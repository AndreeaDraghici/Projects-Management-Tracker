import React, { useEffect, useState, useCallback } from 'react'
import {
  Box, Typography, Paper, Stack, Avatar, IconButton, Tooltip,
  CircularProgress, Alert, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, Chip,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import WorkItemFormFields, { EMPTY_WORK_ITEM } from '../components/WorkItemFormFields'
import api from '../services/api'

/* ─── column config ─────────────────────────────────────────── */
const COLUMNS = [
  { key: 'New',         label: 'New',         color: '#3b82f6', light: '#eff6ff', dot: '#93c5fd' },
  { key: 'In Progress', label: 'In Progress',  color: '#f59e0b', light: '#fffbeb', dot: '#fcd34d' },
  { key: 'Done',        label: 'Done',         color: '#10b981', light: '#ecfdf5', dot: '#6ee7b7' },
  { key: 'Blocked',     label: 'Blocked',      color: '#ef4444', light: '#fef2f2', dot: '#fca5a5' },
]

const TYPE_COLOR = {
  'User Story': { bg: '#eef2ff', text: '#6366f1' },
  'Task':       { bg: '#f0fdf4', text: '#16a34a' },
  'Bug':        { bg: '#fef2f2', text: '#dc2626' },
  'Test Case':  { bg: '#faf5ff', text: '#9333ea' },
}
const PRIORITY_DOT = { Low: '#94a3b8', Medium: '#3b82f6', High: '#f59e0b', Critical: '#ef4444' }

/* ─── KanbanCard ────────────────────────────────────────────── */
function KanbanCard({ item, onDragStart, onClick }) {
  const tc = TYPE_COLOR[item.item_type] || { bg: '#f1f5f9', text: '#64748b' }
  const dueStr = item.due_date
    ? new Date(item.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null
  const isOverdue = item.due_date && new Date(item.due_date) < new Date() && item.status !== 'Done'

  return (
    <Paper
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      onClick={() => onClick(item)}
      elevation={0}
      sx={{
        p: 1.75, borderRadius: 2.5, mb: 1.5,
        border: '1px solid #e2e8f0',
        cursor: 'grab',
        bgcolor: 'white',
        transition: 'transform 0.12s ease, box-shadow 0.12s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 6px 20px rgba(0,0,0,0.09)',
          borderColor: '#c7d2fe',
        },
        '&:active': { cursor: 'grabbing' },
      }}
    >
      {/* Type badge + priority dot */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
        <Box sx={{
          px: 1, py: 0.25, borderRadius: 1, fontSize: 10, fontWeight: 700,
          bgcolor: tc.bg, color: tc.text, textTransform: 'uppercase', letterSpacing: 0.6,
        }}>
          {item.item_type}
        </Box>
        <Tooltip title={`Priority: ${item.priority}`}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: PRIORITY_DOT[item.priority] || '#94a3b8' }} />
        </Tooltip>
      </Stack>

      {/* Title */}
      <Typography
        variant="body2"
        fontWeight={600}
        sx={{ lineHeight: 1.45, mb: 1.25, color: '#1e293b', fontSize: 13 }}
      >
        {item.title}
      </Typography>

      {/* Footer */}
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 500 }}>
          #{item.id}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          {dueStr && (
            <Stack direction="row" alignItems="center" spacing={0.3}>
              <CalendarTodayIcon sx={{ fontSize: 10, color: isOverdue ? '#ef4444' : '#94a3b8' }} />
              <Typography variant="caption" sx={{ color: isOverdue ? '#ef4444' : '#94a3b8', fontSize: 10, fontWeight: 500 }}>
                {dueStr}
              </Typography>
            </Stack>
          )}
          <Avatar sx={{
            width: 22, height: 22, fontSize: 9, fontWeight: 700,
            bgcolor: item.assignee_username ? '#6366f1' : '#e2e8f0',
            color: item.assignee_username ? 'white' : '#94a3b8',
          }}>
            {item.assignee_username ? item.assignee_username.slice(0, 2).toUpperCase() : '?'}
          </Avatar>
        </Stack>
      </Stack>
    </Paper>
  )
}

/* ─── KanbanColumn ──────────────────────────────────────────── */
function KanbanColumn({ col, items, onDragStart, onDrop, onDragOver, onDragLeave, isDragOver, onCardClick }) {
  return (
    <Box
      onDrop={(e) => onDrop(e, col.key)}
      onDragOver={(e) => onDragOver(e, col.key)}
      onDragLeave={onDragLeave}
      sx={{
        width: '100%', minWidth: 0,
        borderRadius: 3,
        bgcolor: isDragOver ? `${col.color}14` : col.light,
        border: isDragOver ? `2px dashed ${col.color}` : '2px solid transparent',
        transition: 'border 0.15s, background 0.15s',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Column header */}
      <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: col.color, boxShadow: `0 0 0 3px ${col.dot}55` }} />
            <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#0f172a', fontSize: 13.5 }}>
              {col.label}
            </Typography>
          </Stack>
          <Box sx={{
            minWidth: 24, height: 22, px: 1, borderRadius: 10,
            bgcolor: col.color, color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 800,
          }}>
            {items.length}
          </Box>
        </Stack>
      </Box>

      {/* Cards area */}
      <Box sx={{ px: 1.5, pb: 2, flex: 1, overflowY: 'auto', minHeight: 80, maxHeight: 'calc(100vh - 220px)' }}>
        {items.length === 0 && (
          <Box sx={{
            border: '2px dashed #e2e8f0', borderRadius: 2, p: 2,
            textAlign: 'center', mt: 0.5,
          }}>
            <Typography variant="caption" color="text.disabled">Drop items here</Typography>
          </Box>
        )}
        {items.map((item) => (
          <KanbanCard
            key={item.id}
            item={item}
            onDragStart={onDragStart}
            onClick={onCardClick}
          />
        ))}
      </Box>
    </Box>
  )
}

/* ─── Main page ─────────────────────────────────────────────── */
export default function KanbanPage() {
  const [items, setItems]       = useState([])
  const [users, setUsers]       = useState([])
  const [sprints, setSprints]   = useState([])
  const [features, setFeatures] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [dragOver, setDragOver] = useState(null)

  /* Edit dialog */
  const [editOpen, setEditOpen]   = useState(false)
  const [editItem, setEditItem]   = useState(null)
  const [editForm, setEditForm]   = useState({})
  const [saving, setSaving]       = useState(false)

  /* Create dialog */
  const [createOpen, setCreateOpen]   = useState(false)
  const [createForm, setCreateForm]   = useState(EMPTY_WORK_ITEM)
  const [creating, setCreating]       = useState(false)
  const [createError, setCreateError] = useState('')

  const loadItems = useCallback(() => {
    api.get('/workitems/').then((r) => setItems(r.data)).catch(() => setError('Failed to reload items.'))
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get('/workitems/'),
      api.get('/users/'),
      api.get('/sprints/'),
      api.get('/features/'),
    ]).then(([wi, u, s, f]) => {
      setItems(wi.data)
      setUsers(u.data)
      setSprints(s.data)
      setFeatures(f.data)
    }).catch(() => setError('Failed to load kanban data.'))
      .finally(() => setLoading(false))
  }, [])

  /* Drag & drop */
  const handleDragStart = (e, itemId) => {
    e.dataTransfer.setData('itemId', String(itemId))
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = async (e, newStatus) => {
    e.preventDefault()
    setDragOver(null)
    const itemId = Number(e.dataTransfer.getData('itemId'))
    const item = items.find((i) => i.id === itemId)
    if (!item || item.status === newStatus) return
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, status: newStatus } : i)))
    try {
      await api.patch(`/workitems/${itemId}/`, { status: newStatus })
    } catch {
      setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, status: item.status } : i)))
      setError('Failed to update status. Please try again.')
    }
  }

  const handleDragOver = (e, col) => { e.preventDefault(); setDragOver(col) }
  const handleDragLeave = () => setDragOver(null)

  /* Edit */
  const openEdit = (item) => {
    setEditItem(item)
    setEditForm({
      title: item.title, description: item.description || '',
      item_type: item.item_type, priority: item.priority, status: item.status,
      feature: item.feature ?? '', sprint: item.sprint ?? '',
      assignee: item.assignee ?? '', due_date: item.due_date || '',
    })
    setEditOpen(true)
  }

  const handleSave = async () => {
    if (!editItem) return
    setSaving(true)
    try {
      await api.patch(`/workitems/${editItem.id}/`, {
        ...editForm,
        feature: editForm.feature || null,
        sprint: editForm.sprint || null,
        assignee: editForm.assignee || null,
        due_date: editForm.due_date || null,
      })
      setEditOpen(false)
      loadItems()
    } catch { setError('Failed to save changes.') }
    finally { setSaving(false) }
  }

  /* Create */
  const handleCreate = async () => {
    if (!createForm.title.trim()) { setCreateError('Title is required.'); return }
    setCreating(true); setCreateError('')
    try {
      await api.post('/workitems/', {
        ...createForm,
        feature: createForm.feature || null,
        sprint: createForm.sprint || null,
        assignee: createForm.assignee || null,
        due_date: createForm.due_date || null,
      })
      setCreateOpen(false)
      loadItems()
    } catch { setCreateError('Failed to create item.') }
    finally { setCreating(false) }
  }

  /* Stats */
  const total = items.length
  const done  = items.filter((i) => i.status === 'Done').length
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 12 }}>
      <CircularProgress size={44} />
    </Box>
  )

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ color: '#0f172a' }}>Kanban Board</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.3}>
            Drag cards between columns to update status · click a card to edit
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Chip
            label={`${pct}% done (${done}/${total})`}
            size="small"
            sx={{
              fontWeight: 700, fontSize: 12,
              bgcolor: pct >= 75 ? '#dcfce7' : pct >= 40 ? '#fef9c3' : '#f1f5f9',
              color:   pct >= 75 ? '#15803d' : pct >= 40 ? '#854d0e' : '#475569',
            }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { setCreateForm(EMPTY_WORK_ITEM); setCreateError(''); setCreateOpen(true) }}
            sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none', boxShadow: 'none' }}
          >
            New Item
          </Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Board */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: 2,
        alignItems: 'flex-start',
        width: '100%',
        pb: 2,
      }}>
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.key}
            col={col}
            items={items.filter((i) => i.status === col.key)}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            isDragOver={dragOver === col.key}
            onCardClick={openEdit}
          />
        ))}
      </Box>

      {/* Edit dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>Edit Work Item</DialogTitle>
        <DialogContent>
          <WorkItemFormFields
            form={editForm} setForm={setEditForm}
            users={users} sprints={sprints} features={features}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setEditOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, boxShadow: 'none' }}>
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>New Work Item</DialogTitle>
        <DialogContent>
          {createError && <Alert severity="error" sx={{ mb: 2 }}>{createError}</Alert>}
          <WorkItemFormFields
            form={createForm} setForm={setCreateForm}
            users={users} sprints={sprints} features={features}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setCreateOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={creating}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, boxShadow: 'none' }}>
            {creating ? 'Creating…' : 'Create Item'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
