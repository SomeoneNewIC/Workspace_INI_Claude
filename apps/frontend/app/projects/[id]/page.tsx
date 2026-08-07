'use client';

import { useProject, useUpdateProject, useDeleteProject, useProjectTasks, useProjectStats } from '@/lib/hooks';
import { Loading } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { data: project, isLoading: projectLoading, error } = useProject(projectId);
  const { data: projectTasks = [] } = useProjectTasks(projectId);
  const { data: stats } = useProjectStats(projectId);
  const updateProject = useUpdateProject(projectId);
  const deleteProject = useDeleteProject();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const isLoading = projectLoading || !stats;

  if (isLoading) {
    return <Loading />;
  }

  if (error || !project) {
    return <ErrorMessage message={error instanceof Error ? error.message : 'Project not found'} />;
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProject.mutateAsync({
      name: name || project.name,
      description: description || project.description,
    });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this project?')) {
      await deleteProject.mutateAsync(projectId);
      router.push('/projects');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link href="/projects" className="text-blue-500 hover:underline mb-4 inline-block">
            ← Back to Projects
          </Link>
          <h1 className="text-3xl font-bold mt-2">{project.name}</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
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
            <label className="block text-sm font-medium mb-2">Project Name</label>
            <input
              type="text"
              value={name || project.name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={description || project.description || ''}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Save Changes
          </button>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div style={{ borderTop: `4px solid ${project.color || '#3b82f6'}` }} className="mb-4">
              <h2 className="text-lg font-semibold mb-2">Project Details</h2>
              <p className="text-gray-600 mb-4">{project.description || 'No description'}</p>
              <span className={`inline-block px-3 py-1 text-sm rounded ${
                project.status === 'ARCHIVED' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {project.status}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Statistics</h2>
            <div className="space-y-4">
              <div>
                <p className="text-gray-600 mb-2">
                  <span className="font-semibold">{stats?.totalTasks}</span> tasks in this project
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${stats?.completionPercentage || 0}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-500 mt-1">{stats?.completionPercentage}% complete</p>
              </div>
              <p className="text-gray-600">
                <span className="font-semibold">{stats?.completedTasks}</span> completed
              </p>
              <p className="text-gray-600">
                <span className="font-semibold">{stats?.pendingTasks}</span> pending
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Project Tasks</h2>
          <Link
            href="/tasks/new"
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Add Task
          </Link>
        </div>

        <div className="space-y-4">
          {projectTasks.map((task) => (
            <div key={task.id} className="border border-gray-200 rounded p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link href={`/tasks/${task.id}`} className="text-lg font-semibold text-blue-600 hover:underline">
                    {task.title}
                  </Link>
                  {task.description && <p className="text-gray-600 mt-1">{task.description}</p>}
                </div>
                <span className={`px-2 py-1 text-xs rounded ${
                  task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {task.status}
                </span>
              </div>
            </div>
          ))}
          {projectTasks.length === 0 && (
            <p className="text-center text-gray-600 py-8">No tasks in this project yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
