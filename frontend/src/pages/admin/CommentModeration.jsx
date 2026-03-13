import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, XCircle, Trash2, Loader2, MessageSquare, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import api from '@/utils/api';

const CommentModeration = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchComments();
  }, [filter]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const url = filter === 'all' ? '/admin/comments' : `/admin/comments?status_filter=${filter}`;
      const response = await api.get(url);
      setComments(response.data);
    } catch (error) {
      toast.error('Failed to fetch comments');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (commentId, status) => {
    try {
      await api.patch(`/admin/comments/${commentId}/status`, { status });
      toast.success(`Comment ${status}!`);
      fetchComments();
    } catch (error) {
      toast.error('Failed to update comment status');
    }
  };

  const handleDelete = async (commentId) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.delete(`/admin/comments/${commentId}`);
      toast.success('Comment deleted');
      fetchComments();
    } catch (error) {
      toast.error('Failed to delete comment');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'status-badge status-pending',
      approved: 'status-badge status-approved',
      rejected: 'status-badge status-rejected'
    };
    return badges[status] || badges.pending;
  };

  return (
    <div className="admin-container">
      <div className="min-h-screen px-8 lg:px-16 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link to="/admin/dashboard" data-testid="back-to-dashboard">
              <Button className="bg-transparent border border-[#2C2C2C] text-[#2C2C2C] hover:bg-[#2C2C2C] hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-[#2C2C2C]" data-testid="comment-moderation-title">
                Comment Moderation
              </h1>
              <p className="text-[#66605B]">Review and manage user comments</p>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-4 mb-8 bg-white p-4 border border-[#E2E0D9]">
            <Filter className="w-5 h-5 text-[#C5A065]" />
            <label className="text-sm font-semibold text-[#2C2C2C] uppercase tracking-wider">
              Filter:
            </label>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-48" data-testid="comment-filter-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="all">All Comments</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Comments List */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-6" data-testid="comments-list">
              {comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-white p-6 border border-[#E2E0D9]"
                  data-testid={`comment-item-${index}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-[#2C2C2C]">{comment.name}</h3>
                        <span className={getStatusBadge(comment.status)}>
                          {comment.status}
                        </span>
                      </div>
                      <p className="text-sm text-[#66605B]">{comment.email}</p>
                      <p className="text-xs text-[#66605B] mt-1">
                        Submitted: {new Date(comment.created_at).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleDelete(comment.id)}
                      data-testid={`delete-comment-${index}`}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="bg-[#F5F5F0] p-4 mb-4">
                    <p className="text-[#2C2C2C] leading-relaxed">{comment.comment_text}</p>
                  </div>

                  {comment.status === 'pending' && (
                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleStatusUpdate(comment.id, 'approved')}
                        data-testid={`approve-comment-${index}`}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleStatusUpdate(comment.id, 'rejected')}
                        data-testid={`reject-comment-${index}`}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20" data-testid="no-comments">
              <MessageSquare className="w-16 h-16 text-[#E8E6E1] mx-auto mb-4" />
              <p className="text-[#66605B]">
                No {filter !== 'all' ? filter : ''} comments found.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentModeration;