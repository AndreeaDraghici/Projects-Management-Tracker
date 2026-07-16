import React, { useEffect, useState, useCallback, useMemo } from 'react'
import {
  Box, Typography, Accordion, AccordionSummary, AccordionDetails,
  Button, Chip, IconButton, Tooltip, Stack, Paper, Table, TableBody,
  TableRow, TableCell, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, FormControl, InputLabel, Select, MenuItem, Grid, Alert,
  CircularProgress, Divider, Avatar, List, ListItem, ListItemText
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import LayersIcon from '@mui/icons-material/Layers'
import SendIcon from '@mui/icons-material/Send'
import WorkItemFormFields, { EMPTY_WORK_ITEM, TYPE_COLORS } from '../components/WorkItemFormFields'
import api from '../services/api'

const PRIORITY_COLORS = { Low: 'default', Medium: 'primary', High: 'warning', Critical: 'error' }
const STATUS_COLORS = { New: 'info', 'In Progress': 'warning', Done: 'success', Blocked: 'error', Open: 'default' }
const FEATURE_PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
const FEATURE_STATUSES = ['Open', 'In Progress', 'Done']

const EMPTY_FEATURE = { title: '', description: '', status: 'Open', priority: 'Medium' }
const EMPTY_PROJECT = { name: '', description: '' }

export default function BacklogPage() {
  const [projects, setProjects] = useState([])
  const [features, setFeatures] = useState([])
  const [workItems, setWorkItems] = useState([])
  const [users, setUsers] = useState([])
  const [sprints, setSprints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ── Project dialog
  const [pDialog, setPDialog] = useState({ open: false, edit: null })
  const [pForm, setPForm] = useState(EMPTY_PROJECT)
  const [pSaving, setPSaving] = useState(false)
  const [pError, setPError] = useState('')

  // ── Feature dialog
  const [fDialog, setFDialog] = useState({ open: false, projectId: null, edit: null })
  const [fForm, setFForm] = useState(EMPTY_FEATURE)
  const [fSaving, setFSaving] = useState(false)
  const [fError, setFError] = useState('')

  // ── Work-item dialog
  const [wiDialog, setWiDialog] = useState({ open: false, featureId: null, edit: null })
  const [wiForm, setWiForm] = useState(EMPTY_WORK_ITEM)
  const [wiSaving, setWiSaving] = useState(false)
  const [wiError, setWiError] = useState('')
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [postingComment, setPostingComment] = useState(false)

  const loadAll = useCallback(() => {
    setLoading(true)
    Promise.all([
      api.get('/projects/'),
      api.get('/features/'),
      api.get('/workitems/'),
    ]).then(([p, f, wi]) => {
      setProjects(p.data)
      setFeatures(f.data)
      setWorkItems(wi.data)
    }).catch(() => setError('Failed to load backlog.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadAll()
    api.get('/users/').then((r) => setUsers(r.data)).catch(() => {})
    api.get('/sprints/').then((r) => setSprints(r.data)).catch(() => {})
  }, [loadAll])

  const featuresByProject = useMemo(() => features.reduce((acc, f) => {
    ;(acc[f.project] = acc[f.project] || []).push(f)
    return acc
  }, {}), [features])

  const itemsByFeature = useMemo(() => workItems.reduce((acc, wi) => {
    const key = wi.feature || 0
    ;(acc[key] = acc[key] || []).push(wi)
    return acc
  }, {}), [workItems])

  // ── Project CRUD ─────────────────────────────────────────────────────────────
  const openCreateProject = () => { setPForm(EMPTY_PROJECT); setPError(''); setPDialog({ open: true, edit: null }) }
  const openEditProject = (p) => { setPForm({ name: p.name, description: p.description || '' }); setPError(''); setPDialog({ open: true, edit: p }) }

  const handleSaveProject = async () => {
    if (!pForm.name.trim()) { setPError('Name is required.'); return }
    setPSaving(true)
    try {
      pDialog.edit
        ? await api.patch(`/projects/${pDialog.edit.id}/`, pForm)
        : await api.post('/projects/', pForm)
      setPDialog({ ...pDialog, open: false })
      loadAll()
    } catch { setPError('Failed to save project.') }
    finally { setPSaving(false) }
  }

  // ── Feature CRUD ─────────────────────────────────────────────────────────────
  const openCreateFeature = (projectId) => {
    setFForm(EMPTY_FEATURE); setFError('')
    setFDialog({ open: true, projectId, edit: null })
  }
  const openEditFeature = (feat) => {
    setFForm({ title: feat.title, description: feat.description || '', status: feat.status, priority: feat.priority })
    setFError(''); setFDialog({ open: true, projectId: feat.project, edit: feat })
  }

  const handleSaveFeature = async () => {
    if (!fForm.title.trim()) { setFError('Title is required.'); return }
    setFSaving(true)
    try {
      fDialog.edit
        ? await api.patch(`/features/${fDialog.edit.id}/`, { ...fForm, project: fDialog.projectId })
        : await api.post('/features/', { ...fForm, project: fDialog.projectId })
      setFDialog({ ...fDialog, open: false })
      loadAll()
    } catch { setFError('Failed to save feature.') }
    finally { setFSaving(false) }
  }

  // ── Work-item CRUD ───────────────────────────────────────────────────────────
  const openCreateWorkItem = (featureId) => {
    setWiForm({ ...EMPTY_WORK_ITEM, feature: featureId })
    setWiError(''); setComments([]); setNewComment('')
    setWiDialog({ open: true, featureId, edit: null })
  }

  const openEditWorkItem = (item) => {
    setWiForm({
      title: item.title, description: item.description || '',
      item_type: item.item_type, priority: item.priority, status: item.status,
      feature: item.feature ?? '', sprint: item.sprint ?? '',
      assignee: item.assignee ?? '', due_date: item.due_date || '',
    })
    setWiError(''); setNewComment('')
    setComments([])
    api.get(`/comments/?work_item=${item.id}`).then(({ data }) => setComments(data)).catch(() => {})
    setWiDialog({ open: true, featureId: item.feature, edit: item })
  }

  const handleSaveWorkItem = async () => {
    if (!wiForm.title.trim()) { setWiError('Title is required.'); return }
    setWiSaving(true)
    try {
      const payload = {
        ...wiForm,
        feature: wiForm.feature || null,
        sprint: wiForm.sprint || null,
        assignee: wiForm.assignee || null,
        due_date: wiForm.due_date || null,
      }
      wiDialog.edit
        ? await api.patch(`/workitems/${wiDialog.edit.id}/`, payload)
        : await api.post('/workitems/', payload)
      setWiDialog({ ...wiDialog, open: false })
      loadAll()
    } catch { setWiError('Failed to save work item.') }
    finally { setWiSaving(false) }
  }

  const handlePostComment = async () => {
    if (!newComment.trim() || !wiDialog.edit) return
    setPostingComment(true)
    try {
      const { data } = await api.post('/comments/', { work_item: wiDialog.edit.id, text: newComment.trim() })
      setComments((prev) => [...prev, data])
      setNewComment('')
    } catch { setWiError('Failed to post comment.') }
    finally { setPostingComment(false) }
  }

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>

  return (
    <Box>
      {/* ── Header ── */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Backlog</Typography>
          <Typography variant="body2" color="text.secondary">
            Project &gt; Feature &gt; Work Items hierarchy
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateProject}>
          New Project
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {projects.length === 0 && (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }} variant="outlined">
          <FolderOpenIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 1 }} />
          <Typography variant="h6" color="text.secondary">No projects yet</Typography>
          <Button variant="contained" sx={{ mt: 2 }} onClick={openCreateProject} startIcon={<AddIcon />}>
            Create first project
          </Button>
        </Paper>
      )}

      {/* ── Project Accordions ── */}
      {projects.map((project) => {
        const projectFeatures = featuresByProject[project.id] || []
        const totalItems = projectFeatures.reduce((sum, f) => sum + (itemsByFeature[f.id]?.length || 0), 0)

        return (
          <Accordion key={project.id} defaultExpanded sx={{ mb: 1, borderRadius: 2, '&:before': { display: 'none' } }} elevation={2}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}
              sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: '8px 8px 0 0',
                '& .MuiAccordionSummary-expandIconWrapper': { color: 'white' } }}>
              <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
                <FolderOpenIcon />
                <Typography fontWeight={700} sx={{ flexGrow: 1 }}>{project.name}</Typography>
                <Chip label={`${projectFeatures.length} features`} size="small"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                <Chip label={`${totalItems} items`} size="small"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                <Tooltip title="Edit project">
                  <IconButton size="small" sx={{ color: 'white' }}
                    onClick={(e) => { e.stopPropagation(); openEditProject(project) }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </AccordionSummary>

            <AccordionDetails sx={{ p: 2 }}>
              {projectFeatures.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, ml: 1 }}>
                  No features yet. Add one below.
                </Typography>
              )}

              {/* Features */}
              {projectFeatures.map((feat) => {
                const items = itemsByFeature[feat.id] || []
                return (
                  <Paper key={feat.id} variant="outlined" sx={{ mb: 2, borderRadius: 2, overflow: 'hidden' }}>
                    {/* Feature header */}
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, py: 1.2, bgcolor: 'grey.50' }}>
                      <LayersIcon color="action" fontSize="small" />
                      <Typography fontWeight={600} sx={{ flexGrow: 1 }}>{feat.title}</Typography>
                      <Chip label={feat.status} size="small" color={STATUS_COLORS[feat.status] || 'default'} variant="outlined" />
                      <Chip label={feat.priority} size="small" color={PRIORITY_COLORS[feat.priority] || 'default'} variant="outlined" />
                      <Chip label={`${items.length} items`} size="small" variant="outlined" />
                      <Tooltip title="Edit feature">
                        <IconButton size="small" onClick={() => openEditFeature(feat)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Button size="small" startIcon={<AddIcon />} onClick={() => openCreateWorkItem(feat.id)}>
                        Add item
                      </Button>
                    </Stack>

                    {/* Work items table */}
                    {items.length > 0 && (
                      <Table size="small">
                        <TableBody>
                          {items.map((item) => (
                            <TableRow key={item.id} hover
                              sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
                              onClick={() => openEditWorkItem(item)}>
                              <TableCell width={10} sx={{ pl: 2 }}>
                                <Typography variant="caption" color="text.disabled">#{item.id}</Typography>
                              </TableCell>
                              <TableCell width={110}>
                                <Chip label={item.item_type} size="small"
                                  color={TYPE_COLORS[item.item_type] || 'default'} variant="outlined"
                                  sx={{ fontSize: 11 }} />
                              </TableCell>
                              <TableCell sx={{ fontWeight: 500 }}>{item.title}</TableCell>
                              <TableCell width={100}>
                                <Chip label={item.priority} size="small"
                                  color={PRIORITY_COLORS[item.priority] || 'default'}
                                  variant="outlined" sx={{ fontSize: 11 }} />
                              </TableCell>
                              <TableCell width={120}>
                                <Chip label={item.status} size="small"
                                  color={STATUS_COLORS[item.status] || 'default'} sx={{ fontSize: 11 }} />
                              </TableCell>
                              <TableCell width={120}>
                                <Typography variant="body2" color="text.secondary">
                                  {item.assignee_username || '—'}
                                </Typography>
                              </TableCell>
                              <TableCell width={100}>
                                <Typography variant="caption" color="text.secondary">
                                  {item.due_date ? new Date(item.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                                </Typography>
                              </TableCell>
                              <TableCell width={40}>
                                <IconButton size="small" onClick={(e) => { e.stopPropagation(); openEditWorkItem(item) }}>
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </Paper>
                )
              })}

              <Button startIcon={<AddIcon />} onClick={() => openCreateFeature(project.id)} sx={{ mt: 1 }}>
                Add feature to {project.name}
              </Button>
            </AccordionDetails>
          </Accordion>
        )
      })}

      {/* ── Project Dialog ── */}
      <Dialog open={pDialog.open} onClose={() => setPDialog({ ...pDialog, open: false })} maxWidth="xs" fullWidth>
        <DialogTitle>{pDialog.edit ? 'Edit Project' : 'New Project'}</DialogTitle>
        <DialogContent dividers>
          {pError && <Alert severity="error" sx={{ mb: 2 }}>{pError}</Alert>}
          <TextField fullWidth label="Project name *" value={pForm.name} sx={{ mb: 2, mt: 1 }}
            onChange={(e) => setPForm((f) => ({ ...f, name: e.target.value }))} />
          <TextField fullWidth label="Description" multiline rows={2} value={pForm.description}
            onChange={(e) => setPForm((f) => ({ ...f, description: e.target.value }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPDialog({ ...pDialog, open: false })}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveProject} disabled={pSaving}>
            {pSaving ? <CircularProgress size={20} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Feature Dialog ── */}
      <Dialog open={fDialog.open} onClose={() => setFDialog({ ...fDialog, open: false })} maxWidth="sm" fullWidth>
        <DialogTitle>{fDialog.edit ? 'Edit Feature' : 'New Feature'}</DialogTitle>
        <DialogContent dividers>
          {fError && <Alert severity="error" sx={{ mb: 2 }}>{fError}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Feature title *" value={fForm.title}
                onChange={(e) => setFForm((f) => ({ ...f, title: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Description" multiline rows={2} value={fForm.description}
                onChange={(e) => setFForm((f) => ({ ...f, description: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={fForm.status} label="Status"
                  onChange={(e) => setFForm((f) => ({ ...f, status: e.target.value }))}>
                  {FEATURE_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select value={fForm.priority} label="Priority"
                  onChange={(e) => setFForm((f) => ({ ...f, priority: e.target.value }))}>
                  {FEATURE_PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFDialog({ ...fDialog, open: false })}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveFeature} disabled={fSaving}>
            {fSaving ? <CircularProgress size={20} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Work-item Dialog ── */}
      <Dialog open={wiDialog.open} onClose={() => setWiDialog({ ...wiDialog, open: false })} maxWidth="sm" fullWidth>
        <DialogTitle>{wiDialog.edit ? `Edit #${wiDialog.edit.id} - ${wiDialog.edit.title}` : 'New Work Item'}</DialogTitle>
        <DialogContent dividers>
          {wiError && <Alert severity="error" sx={{ mb: 2 }}>{wiError}</Alert>}
          <WorkItemFormFields form={wiForm} setForm={setWiForm} users={users} sprints={sprints} features={features} />

          {/* Comments (edit mode only) */}
          {wiDialog.edit && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight={600} mb={1}>Comments</Typography>
              {comments.length === 0 && (
                <Typography variant="body2" color="text.secondary" mb={1}>No comments yet.</Typography>
              )}
              <Stack spacing={1} mb={2}>
                {comments.map((c) => (
                  <Paper key={c.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                      <Avatar sx={{ width: 22, height: 22, fontSize: 11, bgcolor: 'primary.main' }}>
                        {(c.author_username || '?')[0].toUpperCase()}
                      </Avatar>
                      <Typography variant="caption" fontWeight={600}>{c.author_username}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(c.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ pl: 3.5 }}>{c.text}</Typography>
                  </Paper>
                ))}
              </Stack>
              <Stack direction="row" spacing={1}>
                <TextField fullWidth size="small" placeholder="Write a comment..."
                  value={newComment} onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePostComment() } }}
                  multiline maxRows={3} />
                <IconButton color="primary" onClick={handlePostComment} disabled={postingComment || !newComment.trim()}>
                  {postingComment ? <CircularProgress size={20} /> : <SendIcon />}
                </IconButton>
              </Stack>

              {/* Audit log */}
              {wiDialog.edit?.audit_logs?.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight={600} mb={1}>Change History</Typography>
                  <List dense disablePadding>
                    {wiDialog.edit.audit_logs.map((log) => (
                      <ListItem key={log.id} disablePadding sx={{ py: 0.3 }}>
                        <ListItemText
                          primary={log.message}
                          secondary={`${log.user_username ?? 'system'} - ${new Date(log.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`}
                          primaryTypographyProps={{ variant: 'body2' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWiDialog({ ...wiDialog, open: false })}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveWorkItem} disabled={wiSaving}>
            {wiSaving ? <CircularProgress size={20} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
