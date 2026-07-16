import React, { useEffect, useState, useCallback } from 'react'
import {
  Box, Typography, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, Divider, List, ListItem, ListItemText, Alert,
  CircularProgress, TextField, IconButton, Tooltip, Stack, Avatar, Paper
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import SendIcon from '@mui/icons-material/Send'
import { DataGrid } from '@mui/x-data-grid'
import WorkItemFormFields, { EMPTY_WORK_ITEM, TYPE_COLORS } from '../components/WorkItemFormFields'
import api from '../services/api'

const STATUS_COLORS = {
  'New': 'info', 'In Progress': 'warning', 'Done': 'success', 'Blocked': 'error',
}
const PRIORITY_COLORS = {
  'Low': 'default', 'Medium': 'primary', 'High': 'warning', 'Critical': 'error',
}

function StatusChip({ value }) {
  return <Chip label={value} color={STATUS_COLORS[value] || 'default'} size="small" />
}
function PriorityChip({ value }) {
  return <Chip label={value} color={PRIORITY_COLORS[value] || 'default'} size="small" variant="outlined" />
}

export default function WorkItemsPage() {
  const [rows, setRows] = useState([])
  const [users, setUsers] = useState([])
  const [sprints, setSprints] = useState([])
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selected, setSelected] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)

  // comments
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [postingComment, setPostingComment] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState(EMPTY_WORK_ITEM)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  const loadWorkItems = useCallback(() => {
    setLoading(true)
    api.get('/workitems/')
      .then((res) => setRows(res.data))
      .catch(() => setError('Failed to load work items.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadWorkItems()
    api.get('/users/').then((r) => setUsers(r.data)).catch(() => {})
    api.get('/sprints/').then((r) => setSprints(r.data)).catch(() => {})
    api.get('/features/').then((r) => setFeatures(r.data)).catch(() => {})
  }, [loadWorkItems])

  const openDetail = (row) => {
    setSelected(row)
    setEditForm({
      title: row.title || '',
      description: row.description || '',
      item_type: row.item_type || 'User Story',
      priority: row.priority || 'Medium',
      status: row.status || 'New',
      feature: row.feature ?? '',
      sprint: row.sprint ?? '',
      assignee: row.assignee ?? '',
      due_date: row.due_date || '',
    })
    setNewComment('')
    setComments([])
    api.get(`/comments/?work_item=${row.id}`).then(({ data }) => setComments(data)).catch(() => {})
    setDetailOpen(true)
  }

  const handlePostComment = async () => {
    if (!newComment.trim() || !selected) return
    setPostingComment(true)
    try {
      const { data } = await api.post('/comments/', { work_item: selected.id, text: newComment.trim() })
      setComments((prev) => [...prev, data])
      setNewComment('')
    } catch {
      setError('Failed to post comment.')
    } finally {
      setPostingComment(false)
    }
  }

  const handleSave = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const payload = {
        ...editForm,
        sprint: editForm.sprint || null,
        assignee: editForm.assignee || null,
        due_date: editForm.due_date || null,
      }
      await api.patch(`/workitems/${selected.id}/`, payload)
      setDetailOpen(false)
      loadWorkItems()
    } catch {
      setError('Failed to save changes.')
    } finally {
      setSaving(false)
    }
  }

  const openCreate = () => {
    setCreateForm(EMPTY_WORK_ITEM)
    setCreateError('')
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (!createForm.title.trim()) {
      setCreateError('Title is required.')
      return
    }
    setCreating(true)
    setCreateError('')
    try {
      const payload = {
        ...createForm,
        sprint: createForm.sprint || null,
        assignee: createForm.assignee || null,
        due_date: createForm.due_date || null,
      }
      await api.post('/workitems/', payload)
      setCreateOpen(false)
      loadWorkItems()
    } catch {
      setCreateError('Failed to create item. Please check the data.')
    } finally {
      setCreating(false)
    }
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 65 },
    { field: 'title', headerName: 'Title', flex: 2, minWidth: 180 },
    { field: 'item_type', headerName: 'Type', width: 90 },
    {
      field: 'priority', headerName: 'Priority', width: 110,
      renderCell: (p) => <PriorityChip value={p.value} />,
    },
    {
      field: 'status', headerName: 'Status', width: 130,
      renderCell: (p) => <StatusChip value={p.value} />,
    },
    { field: 'assignee_username', headerName: 'Assignee', width: 130 },
    { field: 'feature_title', headerName: 'Feature', width: 160 },
    { field: 'sprint_name', headerName: 'Sprint', width: 150 },
    {
      field: 'due_date', headerName: 'Due Date', width: 120,
      valueFormatter: (p) => p.value ? new Date(p.value).toLocaleDateString('en-US') : '-',
    },
    {
      field: 'created_at', headerName: 'Created At', width: 160,
      valueFormatter: (p) => p.value ? new Date(p.value).toLocaleString('en-US') : '',
    },
    {
      field: 'actions', headerName: '', width: 60, sortable: false,
      renderCell: (p) => (
        <Tooltip title="Edit">
          <IconButton size="small" onClick={() => openDetail(p.row)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ]

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Work Items</Typography>
          <Typography variant="body2" color="text.secondary">
            Double-click a row or use the edit button to update a task.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate} sx={{ height: 42 }}>
          New Task
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ height: 560 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          onRowDoubleClick={(params) => openDetail(params.row)}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick
        />
      </Box>

      {/* Edit Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle>Edit Task #{selected.id}</DialogTitle>
            <DialogContent dividers>
              <WorkItemFormFields form={editForm} setForm={setEditForm} users={users} sprints={sprints} features={features} />

              {/* Comments */}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight={600} mb={1}>Comments</Typography>
              {comments.length === 0 && (
                <Typography variant="body2" color="text.secondary" mb={1}>No comments yet.</Typography>
              )}
              <Stack spacing={1} mb={2}>
                {comments.map((c) => (
                  <Paper key={c.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                      <Avatar sx={{ width: 24, height: 24, fontSize: 12, bgcolor: 'primary.main' }}>
                        {(c.author_username || '?')[0].toUpperCase()}
                      </Avatar>
                      <Typography variant="caption" fontWeight={600}>{c.author_username}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(c.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ pl: 4 }}>{c.text}</Typography>
                  </Paper>
                ))}
              </Stack>
              <Stack direction="row" spacing={1}>
                <TextField
                  fullWidth size="small" placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePostComment() } }}
                  multiline maxRows={3}
                />
                <IconButton color="primary" onClick={handlePostComment} disabled={postingComment || !newComment.trim()}>
                  {postingComment ? <CircularProgress size={20} /> : <SendIcon />}
                </IconButton>
              </Stack>

              {selected.audit_logs?.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight={600} mb={1}>Change History</Typography>
                  <List dense disablePadding>
                    {selected.audit_logs.map((log) => (
                      <ListItem key={log.id} disablePadding sx={{ py: 0.5 }}>
                        <ListItemText
                          primary={log.message}
                          secondary={`${log.user_username ?? 'system'} - ${new Date(log.created_at).toLocaleString('en-US')}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailOpen(false)}>Cancel</Button>
              <Button variant="contained" onClick={handleSave} disabled={saving}>
                {saving ? <CircularProgress size={20} /> : 'Save'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Task</DialogTitle>
        <DialogContent dividers>
          {createError && <Alert severity="error" sx={{ mb: 2 }}>{createError}</Alert>}
          <WorkItemFormFields form={createForm} setForm={setCreateForm} users={users} sprints={sprints} features={features} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={creating}>
            {creating ? <CircularProgress size={20} /> : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
