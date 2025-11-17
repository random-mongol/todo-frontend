'use client';

import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core';
import { Box, Typography, Paper, Chip } from '@mui/material';
import { Task, TaskStatus } from '@/lib/types';
import { api } from '@/lib/api';
import TaskCard from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  onTasksChange: () => void;
}

const statusColumns = [
  { status: TaskStatus.TODO, title: 'To Do', color: '#e3f2fd' },
  { status: TaskStatus.IN_PROGRESS, title: 'In Progress', color: '#fff3e0' },
  { status: TaskStatus.DONE, title: 'Done', color: '#e8f5e9' },
];

export default function KanbanBoard({ tasks, onTasksChange }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;

    const task = tasks.find(t => t.id === taskId);
    if (!task || task.status === newStatus) return;

    try {
      await api.tasks.update(taskId, { status: newStatus });
      onTasksChange();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
        {statusColumns.map(({ status, title, color }) => {
          const columnTasks = getTasksByStatus(status);
          return (
            <KanbanColumn
              key={status}
              status={status}
              title={title}
              color={color}
              tasks={columnTasks}
              onTasksChange={onTasksChange}
            />
          );
        })}
      </Box>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  color: string;
  tasks: Task[];
  onTasksChange: () => void;
}

function KanbanColumn({ status, title, color, tasks, onTasksChange }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        flex: '1 1 300px',
        minWidth: 300,
        maxWidth: 400,
        bgcolor: color,
        borderRadius: 2,
        p: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        <Chip label={tasks.length} size="small" />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onTasksChange={onTasksChange} />
        ))}
      </Box>
    </Box>
  );
}

