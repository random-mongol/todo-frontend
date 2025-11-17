'use client';

import React from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Button,
  Paper,
} from '@mui/material';
import { FilterList as FilterIcon, Clear as ClearIcon } from '@mui/icons-material';
import { TaskStatus, TaskFilters } from '@/lib/types';

interface TaskFiltersProps {
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
}

export default function TaskFiltersComponent({ filters, onFiltersChange }: TaskFiltersProps) {
  const handleStatusChange = (event: SelectChangeEvent) => {
    const value = event.target.value;
    onFiltersChange({
      ...filters,
      status: value ? (value as TaskStatus) : undefined,
    });
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      search: event.target.value || undefined,
    });
  };

  const handleDateChange = (field: 'createdAfter' | 'createdBefore') => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;
    onFiltersChange({
      ...filters,
      [field]: value ? new Date(value).toISOString() : undefined,
    });
  };

  const handleClearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = filters.status || filters.search || filters.createdAfter || filters.createdBefore;

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <FilterIcon />
        <Box component="span" sx={{ fontWeight: 600 }}>
          Filters
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Search"
          placeholder="Search tasks..."
          size="small"
          value={filters.search || ''}
          onChange={handleSearchChange}
          sx={{ minWidth: 200 }}
        />

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={filters.status || ''}
            onChange={handleStatusChange}
            label="Status"
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value={TaskStatus.TODO}>To Do</MenuItem>
            <MenuItem value={TaskStatus.IN_PROGRESS}>In Progress</MenuItem>
            <MenuItem value={TaskStatus.DONE}>Done</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Created After"
          type="date"
          size="small"
          InputLabelProps={{ shrink: true }}
          value={filters.createdAfter ? filters.createdAfter.split('T')[0] : ''}
          onChange={handleDateChange('createdAfter')}
          sx={{ minWidth: 160 }}
        />

        <TextField
          label="Created Before"
          type="date"
          size="small"
          InputLabelProps={{ shrink: true }}
          value={filters.createdBefore ? filters.createdBefore.split('T')[0] : ''}
          onChange={handleDateChange('createdBefore')}
          sx={{ minWidth: 160 }}
        />

        {hasActiveFilters && (
          <Button
            startIcon={<ClearIcon />}
            onClick={handleClearFilters}
            size="small"
          >
            Clear
          </Button>
        )}
      </Box>
    </Paper>
  );
}
