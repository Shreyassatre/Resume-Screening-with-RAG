from typing import List
import re

class SimpleTextSplitter:
    """Simple text splitter - no LangChain needed"""
    
    def __init__(self, chunk_size: int = 800, chunk_overlap: int = 150):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
    
    def split_text(self, text: str) -> List[str]:
        """Split text into chunks with better sentence boundary detection"""
        if not text or not text.strip():
            return []
        
        # Clean text
        text = text.strip()
        
        chunks = []
        start = 0
        text_length = len(text)
        
        while start < text_length:
            end = start + self.chunk_size
            
            # If we're not at the end, try to break at sentence boundary
            if end < text_length:
                # Look for sentence endings in order of preference
                for separator in ['. ', '.\n', '! ', '!\n', '? ', '?\n', '\n\n', '\n', '; ']:
                    # Search backwards from end position
                    last_sep = text.rfind(separator, start, end)
                    if last_sep != -1 and last_sep > start + (self.chunk_size // 2):
                        end = last_sep + len(separator)
                        break
            
            chunk = text[start:end].strip()
            
            # Only add non-empty chunks
            if chunk and len(chunk) > 50:  # Minimum chunk size
                chunks.append(chunk)
            
            # Move start position with overlap
            start = end - self.chunk_overlap
            
            # Prevent infinite loop
            if start <= end - self.chunk_size:
                start = end
        
        return chunks