'use client';

import { useProjects, useDeleteProject } from '@/lib/hooks';
import { Loading } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import Link from 'next/link';

export default function ProjectsPage() {
  const { data: projects, isLoading, error } = useProjects();
  const deleteProject = useDeleteProject();

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Projects</h1>
        <Link
          href="/projects/new"
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          New Project
        </Link>
      </div>

      {error && <ErrorMessage message={error instanceof Error ? error.message : 'Failed to load projects'} />}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects?.map((project) => (
          <div
            key={project.id}
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
            style={{ borderTop: `4px solid ${project.color || '#3b82f6'}` }}
          >
            <h3 className="text-xl font-semibold mb-2">{project.name}</h3>
            {project.description && (
              <p className="text-gray-600 mb-4">{project.description}</p>
            )}
            <span className={`inline-block px-3 py-1 text-sm rounded ${
              project.status === 'ARCHIVED' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {project.status}
            </span>
            <div className="flex gap-2 mt-4">
              <Link
                href={`/projects/${project.id}`}
                className="flex-1 px-3 py-2 text-sm text-center bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                View
              </Link>
              <button
                onClick={() => deleteProject.mutate(project.id)}
                className="px-3 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {projects?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No projects yet</p>
          <Link
            href="/projects/new"
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Create your first project
          </Link>
        </div>
      )}
    </div>
  );
}
