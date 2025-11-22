import chromadb
from chromadb.config import Settings as ChromaSettings
from app.services.llm_service import LLMService
from app.utils.text_splitter import SimpleTextSplitter
from app.config import get_settings
from typing import List, Dict, Any
import uuid

settings = get_settings()

class RAGService:
    def __init__(self):
        self.llm_service = LLMService()
        self.text_splitter = SimpleTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP
        )
        
        # Initialize ChromaDB client
        self.chroma_client = chromadb.PersistentClient(
            path=settings.CHROMA_PERSIST_DIRECTORY
        )
        self.collections = {}
    
    def create_vector_store(self, document_id: str, text: str, metadata: Dict = None) -> str:
        """Create vector store for a document"""
        # Split text into chunks
        chunks = self.text_splitter.split_text(text)
        print(f"📄 Split document into {len(chunks)} chunks")
        
        if len(chunks) == 0:
            print("⚠️ Warning: No chunks created from text")
            return document_id
        
        # Get embeddings
        print(f"🔄 Generating embeddings for {len(chunks)} chunks...")
        embeddings = self.llm_service.get_embeddings(chunks)
        print(f"✅ Generated {len(embeddings)} embeddings")
        
        # Create or get collection
        try:
            # Delete collection if exists (for fresh upload)
            try:
                self.chroma_client.delete_collection(name=f"collection_{document_id}")
                print(f"🗑️ Deleted existing collection for {document_id}")
            except:
                pass
            
            collection = self.chroma_client.create_collection(
                name=f"collection_{document_id}",
                metadata={"document_id": document_id}
            )
            print(f"✅ Created new collection for {document_id}")
        except Exception as e:
            print(f"❌ Error creating collection: {e}")
            collection = self.chroma_client.get_collection(
                name=f"collection_{document_id}"
            )
        
        # Prepare metadata for each chunk
        metadatas = [
            {
                "document_id": document_id,
                "chunk_index": i,
                "chunk_text": chunks[i][:100],  # Store preview
                **(metadata or {})
            }
            for i in range(len(chunks))
        ]
        
        # Generate IDs
        ids = [f"{document_id}_{i}" for i in range(len(chunks))]
        
        # Add to collection
        collection.add(
            embeddings=embeddings,
            documents=chunks,
            metadatas=metadatas,
            ids=ids
        )
        
        print(f"✅ Added {len(chunks)} chunks to vector store")
        
        self.collections[document_id] = collection
        return document_id
    
    def get_collection(self, document_id: str):
        """Get existing collection"""
        if document_id not in self.collections:
            try:
                self.collections[document_id] = self.chroma_client.get_collection(
                    name=f"collection_{document_id}"
                )
            except Exception as e:
                raise ValueError(f"Collection not found for document_id: {document_id}")
        
        return self.collections[document_id]
    
    async def query_documents(
        self,
        resume_id: str,
        jd_id: str,
        question: str,
        top_k: int = None
    ) -> Dict[str, Any]:
        """Query documents using RAG"""
        top_k = top_k or settings.TOP_K_RESULTS
        
        print(f"\n🔍 RAG Query: {question}")
        
        # Get query embedding
        print("🔄 Generating query embedding...")
        query_embedding = self.llm_service.get_query_embedding(question)
        print(f"✅ Query embedding generated (dimension: {len(query_embedding)})")
        
        # Get collections
        try:
            resume_collection = self.get_collection(resume_id)
            jd_collection = self.get_collection(jd_id)
            print(f"✅ Retrieved collections for resume and JD")
        except Exception as e:
            print(f"❌ Error getting collections: {e}")
            return {
                "answer": "Error: Could not find the uploaded documents. Please upload again.",
                "sources": [],
                "confidence": 0,
                "resume_chunks_used": 0,
                "jd_chunks_used": 0
            }
        
        # Search in resume
        print(f"🔍 Searching resume collection (top {top_k})...")
        resume_results = resume_collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        # Search in JD
        print(f"🔍 Searching JD collection (top {top_k})...")
        jd_results = jd_collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        # Extract chunks and scores
        resume_chunks = resume_results['documents'][0] if resume_results['documents'] else []
        resume_distances = resume_results['distances'][0] if resume_results['distances'] else []
        
        jd_chunks = jd_results['documents'][0] if jd_results['documents'] else []
        jd_distances = jd_results['distances'][0] if jd_results['distances'] else []
        
        print(f"📊 Resume: Found {len(resume_chunks)} chunks")
        print(f"📊 JD: Found {len(jd_chunks)} chunks")
        
        if resume_distances:
            print(f"📏 Resume distances: {resume_distances[:3]}")
        if jd_distances:
            print(f"📏 JD distances: {jd_distances[:3]}")
        
        # ChromaDB uses L2 distance (lower is better)
        # For L2 distance: 0 = identical, higher = more different
        # We'll take top chunks regardless of threshold for now
        
        # Use top 3 resume chunks and top 2 JD chunks
        top_resume_chunks = resume_chunks[:3]
        top_jd_chunks = jd_chunks[:2]
        
        print(f"✅ Using {len(top_resume_chunks)} resume chunks and {len(top_jd_chunks)} JD chunks")
        
        if top_resume_chunks:
            print(f"📝 Sample resume chunk: {top_resume_chunks[0][:200]}...")
        
        # Prepare context
        context = ""
        if top_resume_chunks:
            context += "Resume Information:\n"
            for i, chunk in enumerate(top_resume_chunks, 1):
                context += f"\n[Resume Section {i}]\n{chunk}\n"
        
        if top_jd_chunks:
            context += "\nJob Description Information:\n"
            for i, chunk in enumerate(top_jd_chunks, 1):
                context += f"\n[JD Section {i}]\n{chunk}\n"
        
        print(f"📄 Context length: {len(context)} characters")
        print(f"📄 Context preview: {context[:300]}...")
        
        if not context.strip():
            print("⚠️ Warning: Empty context!")
            return {
                "answer": "I couldn't find relevant information in the uploaded documents. Please make sure the resume and job description are properly uploaded.",
                "sources": [],
                "confidence": 0,
                "resume_chunks_used": 0,
                "jd_chunks_used": 0
            }
        
        # Generate answer using LLM
        print("🤖 Calling LLM for answer generation...")
        answer = await self.llm_service.answer_question_with_context(context, question)
        print(f"✅ Answer generated: {answer[:100]}...")
        
        # Calculate confidence based on distances (lower distance = higher confidence)
        if resume_distances:
            # Convert L2 distance to confidence score (inverse relationship)
            # Typical L2 distances range from 0 to ~2 for normalized embeddings
            avg_distance = sum(resume_distances[:3]) / min(3, len(resume_distances))
            # Convert distance to confidence: closer distance = higher confidence
            confidence = max(0, min(100, (1 - avg_distance / 2) * 100))
        else:
            confidence = 0
        
        print(f"📊 Confidence score: {confidence:.2f}%")
        
        return {
            "answer": answer.strip(),
            "sources": top_resume_chunks + top_jd_chunks,
            "confidence": confidence,
            "resume_chunks_used": len(top_resume_chunks),
            "jd_chunks_used": len(top_jd_chunks)
        }
    
    async def semantic_search(self, document_id: str, query: str, top_k: int = 5) -> List[Dict]:
        """Perform semantic search on a document"""
        collection = self.get_collection(document_id)
        query_embedding = self.llm_service.get_query_embedding(query)
        
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        chunks = results['documents'][0] if results['documents'] else []
        distances = results['distances'][0] if results['distances'] else []
        metadatas = results['metadatas'][0] if results['metadatas'] else []
        
        return [
            {
                "content": chunk,
                "score": float(1 / (1 + dist)),  # Convert distance to similarity score
                "metadata": meta
            }
            for chunk, dist, meta in zip(chunks, distances, metadatas)
        ]