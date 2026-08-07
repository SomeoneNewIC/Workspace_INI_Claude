'use client';

import { useState } from 'react';
import { useTasks, useCompleteTask, useDeleteTask } from '@/lib/hooks';
import { Loading } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import Link from 'next/link';

export default function TasksPage() {
  const { data: tasks, isLoading, error } = useTasks();
  const completeTask = useCompleteTask('');
  const deleteTask = useDeleteTask();
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  if (isLoading) {
    return <Loading />;
  }

  const filteredTasks = tasks?.filter((t) => {
    if (filter === 'pending') return t.status === 'PENDING';
    if (filter === 'in_progress') return t.status === 'IN_PROGRESS';
    if (filter === 'completed') return t.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Tasks</h1>
        <Link href="/tasks/new" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          New Task
        </Link>
      </div>

      {error && <ErrorMessage message={error instanceof Error ? error.message : 'Failed to load tasks'} />}

      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded ${
              filter === f ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'
            }`}
          >
            {f === 'in_progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredTasks?.map((task) => (
          <div key={task.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-lg font-semibold">{task.title}</h3>
                {task.description && <p className="text-gray-600 mt-1">{task.description}</p>}
                <div className="flex gap-2 mt-2">
                  {task.tags?.map((tag) => (
                    <span key={tag} className="px-2 py-1 text-xs bg-gray-100 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <span className={`px-2 py-1 text-xs rounded ${
                  task.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                  task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {task.priority}
                </span>
                <span className={`px-2 py-1 text-xs rounded ${
                  task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                  task.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {task.status === 'IN_PROGRESS' ? 'In Progress' : task.status}
                </span>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Link
                href={`/tasks/${task.id}`}
                className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                View
              </Link>
              {(task.status === 'PENDING' || task.status === 'IN_PROGRESS') && (
                <button
                  onClick={() => completeTask.mutate()}
                  className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                >
                  Complete
                </button>
              )}
              <button
                onClick={() => deleteTask.mutate(task.id)}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {filteredTasks?.length === 0 && (
          <p className="text-center text-gray-600 py-8">No tasks found</p>
        )}
      </div>
    </div>
  );
}
