# 6. Frontend Walkthrough — React Code Organization

**For:** Understanding frontend code structure and React patterns  
**Prerequisites:** 01_PROJECT_OVERVIEW.md, 03_DATA_FLOW.md  
**Time to Read:** 15 minutes

---

## Frontend Architecture

**Pattern:** Next.js with React Query for server state

```
pages/                    (Next.js routes)
├── index.tsx            (home: /)
├── dashboard.tsx        (main UI: /dashboard)
├── login.tsx            (login: /login)
├── projects/
│   ├── index.tsx        (projects list: /projects)
│   └── [id].tsx         (project detail: /projects/:id)
└── tasks/
    ├── index.tsx        (tasks list: /tasks)
    └── [id].tsx         (task detail: /tasks/:id)

components/              (Reusable components)
├── ProjectForm.tsx      (create/edit project)
├── TaskForm.tsx         (create/edit task)
├── TaskList.tsx         (display tasks)
└── ...

services/                (API calls)
├── api.ts              (HTTP client setup)
├── projectApi.ts       (project endpoints)
├── taskApi.ts          (task endpoints)
└── ...

hooks/                   (Custom React hooks)
├── useProjects.ts      (fetch/manage projects)
├── useTasks.ts         (fetch/manage tasks)
└── useNotifications.ts (WebSocket notifications)

context/                 (Global state)
├── AuthContext.tsx     (user authentication state)
└── NotificationContext.tsx
```

---

## Key Files

### 1. services/api.ts (HTTP Client)

```typescript
// Base URL depends on environment
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Get JWT from localStorage
function getAuthHeader() {
  const token = localStorage.getItem('jwt');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Generic fetch wrapper
export async function apiCall(endpoint: string, options: any = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...options.headers
    },
    ...options
  });
  
  if (response.status === 401) {
    // Token invalid or expired
    localStorage.removeItem('jwt');
    window.location.href = '/login';
  }
  
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  
  return response.json();
}
```

**Usage:**
```typescript
// GET request
const tasks = await apiCall('/tasks');

// POST request
const newTask = await apiCall('/tasks', {
  method: 'POST',
  body: JSON.stringify({ title: 'New task', priority: 'HIGH' })
});

// PATCH request
const updated = await apiCall(`/tasks/${id}`, {
  method: 'PATCH',
  body: JSON.stringify({ status: 'COMPLETED' })
});
```

### 2. hooks/useTasks.ts (Server State)

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiCall } from '../services/api';

export function useTasks() {
  const queryClient = useQueryClient();
  
  // 1. FETCH tasks (with caching)
  const { data: tasks = [], isLoading, error } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => apiCall('/tasks'),
    staleTime: 1000 * 60,  // Cache for 1 minute
    refetchInterval: 1000 * 60  // Refetch every minute
  });
  
  // 2. CREATE task (with optimistic update)
  const { mutate: createTask } = useMutation(
    (newTask) => apiCall('/tasks', {
      method: 'POST',
      body: JSON.stringify(newTask)
    }),
    {
      onMutate: (newTask) => {
        // Optimistic: update UI immediately
        queryClient.setQueryData(['tasks'], (old) => [...old, newTask]);
      },
      onSuccess: (data) => {
        // Refetch to get server data with generated ID
        queryClient.invalidateQueries(['tasks']);
      },
      onError: (error) => {
        // Show error to user
        showError('Failed to create task');
      }
    }
  );
  
  // 3. UPDATE task
  const { mutate: updateTask } = useMutation(
    ({ id, updates }) => apiCall(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['tasks']);
      }
    }
  );
  
  // 4. DELETE task
  const { mutate: deleteTask } = useMutation(
    (id) => apiCall(`/tasks/${id}`, { method: 'DELETE' }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['tasks']);
      }
    }
  );
  
  return {
    tasks,
    isLoading,
    error,
    createTask,
    updateTask,
    deleteTask
  };
}
```

**Why React Query?**
- ✅ Automatic caching (reduces server requests)
- ✅ Optimistic updates (UI updates before server response)
- ✅ Automatic refetching (keeps data fresh)
- ✅ Error handling (built-in retry and error callbacks)
- ✅ Background synchronization (syncs when tab comes to foreground)

**Usage in component:**
```typescript
export default function TasksPage() {
  const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      {tasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          onUpdate={(updates) => updateTask({ id: task.id, updates })}
          onDelete={() => deleteTask(task.id)}
        />
      ))}
    </div>
  );
}
```

### 3. hooks/useNotifications.ts (WebSocket)

```typescript
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  
  useEffect(() => {
    // Connect to WebSocket
    const newSocket = io('http://localhost:3001', {
      auth: {
        token: localStorage.getItem('jwt')
      }
    });
    
    // When connected, authenticate with server
    newSocket.on('connect', () => {
      const userId = getUserIdFromToken();  // Extract from JWT
      newSocket.emit('authenticate', userId);
    });
    
    // Listen for incoming notifications
    newSocket.on('notification', (notification) => {
      setNotifications(prev => [notification, ...prev]);
      
      // Show toast to user
      showToast(`Task ${notification.type.toLowerCase()}`);
    });
    
    setSocket(newSocket);
    
    return () => newSocket.close();
  }, []);
  
  return { notifications, socket };
}
```

**Usage:**
```typescript
export default function App() {
  const { notifications } = useNotifications();
  
  return (
    <div>
      {/* Bell icon with badge count */}
      <NotificationBell count={notifications.length} />
    </div>
  );
}
```

### 4. pages/dashboard.tsx (Main UI)

```typescript
import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useProjects } from '../hooks/useProjects';
import TaskList from '../components/TaskList';
import ProjectList from '../components/ProjectList';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('projects');
  
  const { tasks, isLoading: tasksLoading, createTask, updateTask, deleteTask } = useTasks();
  const { projects, createProject, updateProject, deleteProject } = useProjects();
  
  if (tasksLoading) return <div>Loading...</div>;
  
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">My Tasks</h1>
      
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('projects')}
          className={activeTab === 'projects' ? 'font-bold' : ''}
        >
          Projects
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={activeTab === 'tasks' ? 'font-bold' : ''}
        >
          Tasks
        </button>
      </div>
      
      {activeTab === 'projects' && (
        <ProjectList
          projects={projects}
          onAdd={createProject}
          onUpdate={updateProject}
          onDelete={deleteProject}
        />
      )}
      
      {activeTab === 'tasks' && (
        <TaskList
          tasks={tasks}
          onAdd={createTask}
          onUpdate={updateTask}
          onDelete={deleteTask}
        />
      )}
    </div>
  );
}
```

### 5. components/TaskList.tsx (Display)

```typescript
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';

export default function TaskList({ tasks, onAdd, onUpdate, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  
  return (
    <div>
      {/* Create task button */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-4 px-4 py-2 bg-blue-500 text-white rounded"
      >
        + New Task
      </button>
      
      {/* Create task form */}
      {showForm && (
        <TaskForm
          onSubmit={(data) => {
            onAdd(data);
            setShowForm(false);
          }}
        />
      )}
      
      {/* Task cards */}
      <div className="space-y-3">
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={(updates) => onUpdate({ id: task.id, updates })}
            onDelete={() => onDelete(task.id)}
          />
        ))}
      </div>
    </div>
  );
}
```

### 6. components/TaskForm.tsx (Form)

```typescript
import { useState } from 'react';

export default function TaskForm({ onSubmit, initialTask = null }) {
  const [formData, setFormData] = useState(initialTask || {
    title: '',
    priority: 'MEDIUM',
    dueDate: '',
    projectId: ''
  });
  
  const [errors, setErrors] = useState({});
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      setErrors({ title: 'Title is required' });
      return;
    }
    
    if (!formData.projectId) {
      setErrors({ projectId: 'Project is required' });
      return;
    }
    
    onSubmit(formData);
  };
  
  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded bg-gray-50">
      <div className="mb-4">
        <label className="block font-bold mb-1">Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
        />
        {errors.title && <span className="text-red-500 text-sm">{errors.title}</span>}
      </div>
      
      <div className="mb-4">
        <label className="block font-bold mb-1">Priority</label>
        <select
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>
      
      <div className="mb-4">
        <label className="block font-bold mb-1">Due Date</label>
        <input
          type="datetime-local"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
        />
      </div>
      
      <button
        type="submit"
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        {initialTask ? 'Update' : 'Create'} Task
      </button>
    </form>
  );
}
```

---

## Context: AuthContext.tsx (Global State)

```typescript
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Check if JWT exists on page load
    const token = localStorage.getItem('jwt');
    if (token) {
      // Decode JWT to get userId
      const userId = parseJwt(token).sub;
      setUser({ id: userId });
    }
    setLoading(false);
  }, []);
  
  const login = (token) => {
    localStorage.setItem('jwt', token);
    const userId = parseJwt(token).sub;
    setUser({ id: userId });
  };
  
  const logout = () => {
    localStorage.removeItem('jwt');
    setUser(null);
  };
  
  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(base64));
}
```

---

## Styling with TailwindCSS

**Pattern:** Utility classes (not component-based CSS)

```typescript
// Bad: Custom CSS
const TaskCard = () => (
  <div className="task-card">
    <h3>{task.title}</h3>
  </div>
);

// Good: TailwindCSS utilities
const TaskCard = () => (
  <div className="p-4 border rounded-lg bg-white shadow hover:shadow-lg">
    <h3 className="text-lg font-bold text-gray-800">{task.title}</h3>
  </div>
);
```

**Common classes:**
```
p-4           // padding: 1rem
mb-6          // margin-bottom: 1.5rem
border        // border: 1px
rounded       // border-radius
bg-white      // background: white
text-lg       // font-size: 1.125rem
font-bold     // font-weight: bold
```

---

## Error Handling

### API Error
```typescript
const { mutate: createTask } = useMutation(
  (data) => apiCall('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  {
    onError: (error) => {
      showToast(error.message, 'error');
    }
  }
);
```

### Component Error Boundary
```typescript
export function ErrorBoundary({ children }) {
  const [hasError, setHasError] = useState(false);
  
  useEffect(() => {
    const errorHandler = () => setHasError(true);
    window.addEventListener('error', errorHandler);
    return () => window.removeEventListener('error', errorHandler);
  }, []);
  
  if (hasError) {
    return <div>Something went wrong. Please refresh.</div>;
  }
  
  return children;
}
```

---

## Responsive Design (TailwindCSS Breakpoints)

```typescript
// Mobile first
<div className="
  grid grid-cols-1        // 1 column on mobile
  sm:grid-cols-2          // 2 columns on tablet (640px+)
  lg:grid-cols-3          // 3 columns on desktop (1024px+)
">
```

---

## TypeScript Types

```typescript
// Define types in shared package
// packages/shared/src/types.ts

export interface Task {
  id: string;
  title: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  projectId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Use in component
import { Task } from '@ini-todomanager/shared';

const TaskCard: React.FC<{ task: Task }> = ({ task }) => {
  return <div>{task.title}</div>;
};
```

---

## Loading & Error States

```typescript
export default function TasksPage() {
  const { tasks, isLoading, error } = useTasks();
  
  if (isLoading) {
    return <div className="text-center p-8">Loading...</div>;
  }
  
  if (error) {
    return <div className="text-red-500 p-8">Error: {error.message}</div>;
  }
  
  if (tasks.length === 0) {
    return (
      <div className="text-center p-8 text-gray-500">
        No tasks yet. Create one to get started.
      </div>
    );
  }
  
  return <TaskList tasks={tasks} />;
}
```

---

## Key Patterns

### Pattern 1: Controlled Component
```typescript
const [formData, setFormData] = useState({ title: '' });

const handleChange = (e) => {
  setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
};

<input value={formData.title} onChange={handleChange} />
```

### Pattern 2: Render Conditional
```typescript
{isLoading ? <Loading /> : tasks.length > 0 ? <TaskList /> : <Empty />}
```

### Pattern 3: Event Delegation
```typescript
<TaskList
  tasks={tasks}
  onUpdate={(id, updates) => updateTask({ id, updates })}
/>
```

---

## Common Mistakes

### Mistake 1: Forgetting to attach JWT to requests
```typescript
// WRONG: No Authorization header
const tasks = await fetch('/api/tasks');

// RIGHT: Include JWT
const tasks = await apiCall('/api/tasks');  // Adds Authorization header
```

### Mistake 2: Not handling loading state
```typescript
// Component might crash if tasks undefined
tasks.map(t => ...)  // Error if tasks null

// RIGHT: Check loading and handle
if (isLoading) return <Loading />;
tasks.map(t => ...)
```

### Mistake 3: Stale cache
```typescript
// WRONG: Cache never updated
queryClient.setQueryData(['tasks'], tasks);
// Later, backend changes data, but frontend doesn't know

// RIGHT: Invalidate cache to refetch
queryClient.invalidateQueries(['tasks']);
```

### Mistake 4: Not updating optimistic UI
```typescript
// WRONG: Form closes immediately (confusing UX)
onSubmit={() => setShowForm(false)};

// RIGHT: Wait for server response
onSubmit: () => {
  setShowForm(false);
  queryClient.invalidateQueries(['tasks']);
}
```

---

## Next Steps

- **07_DATABASE_GUIDE.md** — Database schema
- **08_TESTING_GUIDE.md** — Frontend testing
- **09_DEPLOYMENT_GUIDE.md** — Build and deploy
