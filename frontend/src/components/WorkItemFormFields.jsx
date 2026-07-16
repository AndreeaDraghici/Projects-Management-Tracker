import React from 'react'
import {
  Grid, TextField, FormControl, InputLabel, Select, MenuItem
} from '@mui/material'

export const WORK_ITEM_TYPES = ['User Story', 'Task', 'Bug', 'Test Case']
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
export const STATUSES = ['New', 'In Progress', 'Done', 'Blocked']

export const TYPE_COLORS = {
  'User Story': 'primary',
  'Task': 'success',
  'Bug': 'error',
  'Test Case': 'secondary',
}

export const EMPTY_WORK_ITEM = {
  title: '', description: '', item_type: 'User Story', priority: 'Medium',
  status: 'New', feature: '', sprint: '', assignee: '', due_date: '',
}

export default function WorkItemFormFields({ form, setForm, users, sprints, features }) {
  return (
    <Grid container spacing={2} sx={{ pt: 1 }}>
      <Grid item xs={12}>
        <TextField fullWidth label="Title *" value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth label="Description" multiline rows={3} value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth size="small">
          <InputLabel>Type</InputLabel>
          <Select value={form.item_type} label="Type"
            onChange={(e) => setForm((f) => ({ ...f, item_type: e.target.value }))}>
            {WORK_ITEM_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth size="small">
          <InputLabel>Priority</InputLabel>
          <Select value={form.priority} label="Priority"
            onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
            {PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth size="small">
          <InputLabel>Status</InputLabel>
          <Select value={form.status} label="Status"
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={6}>
        <TextField fullWidth size="small" label="Due Date" type="date"
          InputLabelProps={{ shrink: true }}
          value={form.due_date}
          onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))} />
      </Grid>
      {features !== undefined && (
        <Grid item xs={6}>
          <FormControl fullWidth size="small">
            <InputLabel>Feature</InputLabel>
            <Select value={form.feature ?? ''} label="Feature"
              onChange={(e) => setForm((f) => ({ ...f, feature: e.target.value }))}>
              <MenuItem value=""><em>No feature</em></MenuItem>
              {features.map((f) => (
                <MenuItem key={f.id} value={f.id}>{f.project_name} / {f.title}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      )}
      <Grid item xs={features !== undefined ? 6 : 12}>
        <FormControl fullWidth size="small">
          <InputLabel>Assignee</InputLabel>
          <Select value={form.assignee ?? ''} label="Assignee"
            onChange={(e) => setForm((f) => ({ ...f, assignee: e.target.value }))}>
            <MenuItem value=""><em>Unassigned</em></MenuItem>
            {users.map((u) => <MenuItem key={u.id} value={u.id}>{u.username}</MenuItem>)}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12}>
        <FormControl fullWidth size="small">
          <InputLabel>Sprint</InputLabel>
          <Select value={form.sprint ?? ''} label="Sprint"
            onChange={(e) => setForm((f) => ({ ...f, sprint: e.target.value }))}>
            <MenuItem value=""><em>No sprint</em></MenuItem>
            {sprints.map((s) => (
              <MenuItem key={s.id} value={s.id}>{s.project_name} - {s.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  )
}
