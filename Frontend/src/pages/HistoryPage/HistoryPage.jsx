import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
  getAnalysisHistory,
  updateAnalysisHistory,
  deleteAnalysisHistory,
  getAllTags,
  getHistoryStats
} from '../../config/api';
import HistoryCard from '../../components/HistoryCard/HistoryCard';
import Loading from '../../components/Loading/Loading';
import './HistoryPage.css';

const HistoryPage = () => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [allTags, setAllTags] = useState([]);
  
  // Filters
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    tags: '',
    min_score: '',
    max_score: '',
    sort: '-createdAt'
  });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [historyData, tagsData, statsData] = await Promise.all([
        getAnalysisHistory(filters),
        getAllTags(),
        getHistoryStats()
      ]);

      setAnalyses(historyData.data);
      setAllTags(tagsData.data);
      setStats(statsData.data);
    } catch (error) {
      console.error('Error loading history:', error);
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateAnalysisHistory(id, { status: newStatus });
      toast.success('Status updated');
      loadData();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this analysis?')) {
      return;
    }

    try {
      await deleteAnalysisHistory(id);
      toast.success('Analysis deleted');
      loadData();
    } catch (error) {
      console.error('Error deleting analysis:', error);
      toast.error('Failed to delete analysis');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      tags: '',
      min_score: '',
      max_score: '',
      sort: '-createdAt'
    });
  };

  if (loading && analyses.length === 0) {
    return <Loading message="Loading analysis history..." />;
  }

  return (
    <div className="history-page">
      <Toaster position="top-right" />

      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header"
        >
          <h1 className="page-title gradient-text">Candidate Analysis History</h1>
          <p className="page-subtitle">
            View and manage all previous candidate screenings
          </p>
        </motion.div>

        {/* Stats */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="stats-container"
          >
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Total Analyses</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-content">
                <div className="stat-value">{stats.average_score.toFixed(1)}%</div>
                <div className="stat-label">Avg Match Score</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-value">
                  {stats.by_status.find(s => s._id === 'shortlisted')?.count || 0}
                </div>
                <div className="stat-label">Shortlisted</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-content">
                <div className="stat-value">
                  {stats.by_status.find(s => s._id === 'hired')?.count || 0}
                </div>
                <div className="stat-label">Hired</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="filters-container card"
        >
          <div className="filters-grid">
            <input
              type="text"
              placeholder="Search candidates..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="filter-input"
            />

            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interviewed">Interviewed</option>
              <option value="hired">Hired</option>
              <option value="rejected">Rejected</option>
            </select>

            <input
              type="number"
              placeholder="Min Score"
              value={filters.min_score}
              onChange={(e) => handleFilterChange('min_score', e.target.value)}
              className="filter-input"
              min="0"
              max="100"
            />

            <input
              type="number"
              placeholder="Max Score"
              value={filters.max_score}
              onChange={(e) => handleFilterChange('max_score', e.target.value)}
              className="filter-input"
              min="0"
              max="100"
            />

            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="filter-select"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="-match_score.overall_score">Highest Score</option>
              <option value="match_score.overall_score">Lowest Score</option>
            </select>

            <button onClick={clearFilters} className="btn-clear-filters">
              Clear Filters
            </button>
          </div>
        </motion.div>

        {/* Results */}
        <div className="results-header">
          <h2 className="results-title">
            {analyses.length} {analyses.length === 1 ? 'Result' : 'Results'}
          </h2>
        </div>

        {analyses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3 className="empty-title">No analyses found</h3>
            <p className="empty-description">
              Try adjusting your filters or start a new analysis
            </p>
          </div>
        ) : (
          <div className="history-grid">
            {analyses.map((analysis) => (
              <HistoryCard
                key={analysis._id}
                analysis={analysis}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;