'use client';

import { useTask, useUpdateTask, useCompleteTask, useDeleteTask, useProject } from '@/lib/hooks';
import { Loading } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';

export default function TaskDetailPage() {
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;
  const { data: task, isLoading, error } = useTask(taskId);
  const { data: project } = useProject(task?.projectId || '');
  const updateTask = useUpdateTask(taskId);
  const completeTask = useCompleteTask(taskId);
  const deleteTask = useDeleteTask();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [dueDate, setDueDate] = useState('');

  if (isLoading) {
    return <Loading />;
  }

  if (error || !task) {
    return <ErrorMessage message={error instanceof Error ? error.message : 'Task not found'} />;
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateTask.mutateAsync({
      title: title || task.title,
      description: description || task.description,
      priority: priority || task.priority,
      status: status || task.status,
      dueDate: dueDate || (task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''),
    });
    setIsEditing(false);
  };

  const handleComplete = async () => {
    await completeTask.mutateAsync();
    router.push('/tasks');
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask.mutateAsync(taskId);
      router.push('/tasks');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link href="/tasks" className="text-blue-500 hover:underline mb-4 inline-block">
            ← Back to Tasks
          </Link>
          <h1 className="text-3xl font-bold mt-2">{task.title}</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
          {(task.status === 'PENDING' || task.status === 'IN_PROGRESS') && (
            <button
              onClick={handleComplete}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              Complete
            </button>
          )}
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Delete
          </button>
        </div>
      </div>

      {isEditing ? (
        <form onSubmit={handleUpdate} className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Task Title</label>
            <input
              type="text"
              value={title || task.title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={description || task.description || ''}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={status || task.status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <select
                value={priority || task.priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Due Date</label>
              <input
                type="date"
                value={dueDate || (task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '')}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Save Changes
          </button>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-sm font-semibold text-gray-600 mb-2">Status</h2>
            <span className={`inline-block px-3 py-1 text-sm rounded ${
              task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
              task.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {task.status === 'IN_PROGRESS' ? 'In Progress' : task.status}
            </span>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-sm font-semibold text-gray-600 mb-2">Priority</h2>
            <span className={`inline-block px-3 py-1 text-sm rounded ${
              task.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
              task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {task.priority}
            </span>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-sm font-semibold text-gray-600 mb-2">Due Date</h2>
            <p className="text-lg">
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set'}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Description</h2>
        <p className="text-gray-600">{task.description || 'No description provided'}</p>
      </div>

      {task.projectId && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Project</h2>
          {project ? (
            <Link
              href={`/projects/${task.projectId}`}
              className="text-blue-600 hover:underline"
            >
              {project.name}
            </Link>
          ) : (
            <p className="text-gray-600">Loading project...</p>
          )}
        </div>
      )}

      {task.tags && task.tags.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-lg font-semibold mb-4">Tags</h2>
          <div className="flex gap-2">
            {task.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-800 rounded text-sm">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
