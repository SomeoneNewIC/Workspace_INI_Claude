'use client';

import { useTasks, useProjects } from '@/lib/hooks';
import { Loading } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: tasks, isLoading: tasksLoading, error: tasksError } = useTasks();
  const { data: projects, isLoading: projectsLoading, error: projectsError } = useProjects();

  if (tasksLoading || projectsLoading) {
    return <Loading />;
  }

  const uncompletedTasks = tasks?.filter((t) => t.status === 'PENDING') || [];
  const completedTasks = tasks?.filter((t) => t.status === 'COMPLETED') || [];

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {(tasksError || projectsError) && (
        <>
          {tasksError && <ErrorMessage message={tasksError instanceof Error ? tasksError.message : 'Failed to load tasks'} />}
          {projectsError && <ErrorMessage message={projectsError instanceof Error ? projectsError.message : 'Failed to load projects'} />}
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Task Summary</h2>
          <div className="space-y-2">
            <p className="text-gray-600">
              <span className="font-semibold">{uncompletedTasks.length}</span> pending tasks
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">{completedTasks.length}</span> completed tasks
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">{tasks?.length || 0}</span> total tasks
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Projects</h2>
          <div className="space-y-2">
            <p className="text-gray-600">
              <span className="font-semibold">{projects?.length || 0}</span> active projects
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="flex gap-4">
          <Link
            href="/tasks/new"
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Create Task
          </Link>
          <Link
            href="/projects/new"
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Create Project
          </Link>
          <Link
            href="/tasks"
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            View All Tasks
          </Link>
        </div>
      </div>
    </div>
  );
}
