import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Brain,
    LayoutDashboard,
    FolderKanban,
    FileText,
    ListTodo,
    Settings,
    LogOut,
    Search,
    CalendarDays,
    Circle,
    CheckCircle2,
    Clock,
    RefreshCw,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function Tasks() {
    const { user } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [updatingTaskId, setUpdatingTaskId] = useState(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const tasksPerPage = 10;

    // Fetch tasks from backend
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/tasks");

            setTasks(response.data.tasks || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your tasks. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Update task status
    const handleStatusChange = async (taskId, newStatus) => {
        try {
            setUpdatingTaskId(taskId);
            setError("");

            await API.put(`/tasks/${taskId}/status`, {
                status: newStatus
            });

            setTasks((prevTasks) =>
                prevTasks.map((task) =>
                    task.id === taskId
                        ? { ...task, status: newStatus }
                        : task
                )
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update task status."
            );
        } finally {
            setUpdatingTaskId(null);
        }
    };

    // Filter and search tasks
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesFilter =
                activeFilter === "all" ||
                task.status === activeFilter;

            const search = searchTerm.toLowerCase().trim();

            const matchesSearch =
                task.title?.toLowerCase().includes(search) ||
                task.description?.toLowerCase().includes(search) ||
                task.project_name?.toLowerCase().includes(search) ||
                task.owner?.toLowerCase().includes(search);

            return matchesFilter && matchesSearch;
        });
    }, [tasks, activeFilter, searchTerm]);

    // Pagination calculations
    const totalPages = Math.ceil(
        filteredTasks.length / tasksPerPage
    );

    const startIndex = (currentPage - 1) * tasksPerPage;

    const paginatedTasks = filteredTasks.slice(
        startIndex,
        startIndex + tasksPerPage
    );

    // Reset pagination when filters or search change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter, searchTerm]);

    // Keep current page valid if tasks are removed or filtered
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }

        if (totalPages === 0 && currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [totalPages, currentPage]);

    // Task statistics
    const counts = {
        all: tasks.length,
        pending: tasks.filter(
            (task) => task.status === "pending"
        ).length,
        in_progress: tasks.filter(
            (task) => task.status === "in_progress"
        ).length,
        completed: tasks.filter(
            (task) => task.status === "completed"
        ).length
    };

    // Format due date
    const formatDate = (date) => {
        if (!date) return "No due date";

        return new Date(date).toLocaleDateString("en-ZA", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        });
    };

    // Check overdue tasks
    const isOverdue = (date, status) => {
        if (!date || status === "completed") return false;

        const dueDate = new Date(date);
        const today = new Date();

        dueDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        return dueDate < today;
    };

    // Priority styling
    const getPriorityClass = (priority) => {
        return `task-priority task-priority-${priority || "medium"}`;
    };

    // Status labels
    const getStatusLabel = (status) => {
        const labels = {
            pending: "Pending",
            in_progress: "In Progress",
            completed: "Completed"
        };

        return labels[status] || status;
    };

    // Logout
    const handleLogout = () => {
        logout();
    };

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="dashboard-sidebar">
                <div className="sidebar-brand">
                    <div className="sidebar-logo">
                        <Brain size={24} />
                    </div>

                    <h4>TaskMind</h4>
                </div>

                <div className="sidebar-menu">

                    <p className="sidebar-label">WORKSPACE</p>

                    <Link to="/dashboard" className="sidebar-link">
                        <LayoutDashboard size={18} />
                        Dashboard
                    </Link>

                    <Link to="/notes" className="sidebar-link">
                        <FileText size={18} />
                        My Notes
                    </Link>

                    <Link to="/tasks" className="sidebar-link active">
                        <ListTodo size={18} />
                        My Tasks
                    </Link>

                    <Link to="/projects" className="sidebar-link">
                        <FolderKanban size={18} />
                        Projects
                    </Link>

                    <Link to="/planner" className="sidebar-link">
                        <CalendarDays size={18} />
                        Daily Planner
                    </Link>

                    <p className="sidebar-label">PREFERENCES</p>

                    <Link to="/settings" className="sidebar-link">
                        <Settings size={18} />
                        Settings
                    </Link>

                </div>

                <div className="sidebar-user">

                    <div className="user-avatar">
                        {user?.full_name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <div className="user-details">
                        <strong>{user?.full_name || "User"}</strong>
                        <small>{user?.email || ""}</small>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                <div className="dashboard-header">

                    <div>
                        <h2>My Tasks</h2>
                        <p>
                            Keep track of everything you need to get done.
                        </p>
                    </div>

                    <button
                        className="btn btn-primary dashboard-create-btn"
                        onClick={fetchTasks}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                </div>

                {/* Task Statistics */}
                <div className="task-overview-grid">

                    <div className="task-overview-card">
                        <div className="task-overview-icon">
                            <ListTodo size={20} />
                        </div>

                        <span>Total Tasks</span>
                        <h2>{counts.all}</h2>
                    </div>

                    <div className="task-overview-card">
                        <div className="task-overview-icon pending-icon">
                            <Circle size={20} />
                        </div>

                        <span>Pending</span>
                        <h2>{counts.pending}</h2>
                    </div>

                    <div className="task-overview-card">
                        <div className="task-overview-icon progress-icon">
                            <Clock size={20} />
                        </div>

                        <span>In Progress</span>
                        <h2>{counts.in_progress}</h2>
                    </div>

                    <div className="task-overview-card">
                        <div className="task-overview-icon completed-icon">
                            <CheckCircle2 size={20} />
                        </div>

                        <span>Completed</span>
                        <h2>{counts.completed}</h2>
                    </div>

                </div>

                {/* Tasks Section */}
                <div className="tasks-content">

                    {/* Toolbar */}
                    <div className="tasks-toolbar">

                        <div className="tasks-filters">

                            {[
                                { value: "all", label: "All Tasks" },
                                { value: "pending", label: "Pending" },
                                { value: "in_progress", label: "In Progress" },
                                { value: "completed", label: "Completed" }
                            ].map((filter) => (

                                <button
                                    key={filter.value}
                                    className={
                                        activeFilter === filter.value
                                            ? "task-filter active"
                                            : "task-filter"
                                    }
                                    onClick={() =>
                                        setActiveFilter(filter.value)
                                    }
                                >
                                    {filter.label}

                                    <span>
                                        {counts[filter.value]}
                                    </span>
                                </button>

                            ))}

                        </div>

                        <div className="tasks-search">

                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={searchTerm}
                                onChange={(e) =>
                                    setSearchTerm(e.target.value)
                                }
                            />

                        </div>

                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (

                        <div className="tasks-empty">
                            <p>Loading your tasks...</p>
                        </div>

                    ) : filteredTasks.length === 0 ? (

                        /* Empty State */
                        <div className="tasks-empty">

                            <div className="tasks-empty-icon">
                                <ListTodo size={32} />
                            </div>

                            <h3>
                                {tasks.length === 0
                                    ? "No tasks yet"
                                    : "No matching tasks"}
                            </h3>

                            <p>
                                {tasks.length === 0
                                    ? "Generate AI action items from your notes and save them here."
                                    : "Try changing your filter or search term."}
                            </p>

                            {tasks.length === 0 && (
                                <Link
                                    to="/notes"
                                    className="dashboard-create-btn"
                                >
                                    Go to Notes
                                </Link>
                            )}

                        </div>

                    ) : (

                        <>

                            {/* Tasks List */}
                            <div className="tasks-list">

                                {paginatedTasks.map((task) => (

                                    <div className="task-card" key={task.id}>

                                        <div className="task-card-main">

                                            <div className="task-card-title">

                                                {task.status === "completed" ? (
                                                    <CheckCircle2
                                                        size={20}
                                                        className="task-completed-icon"
                                                    />
                                                ) : (
                                                    <Circle
                                                        size={20}
                                                        className="task-pending-icon"
                                                    />
                                                )}

                                                <div>
                                                    <h3>{task.title}</h3>

                                                    {task.description && (
                                                        <p>{task.description}</p>
                                                    )}
                                                </div>

                                            </div>

                                            {/* Priority and Status */}
                                            <div className="task-card-badges">

                                                <span className={getPriorityClass(task.priority)}>
                                                    {task.priority || "medium"}
                                                </span>

                                                <span className={`task-status task-status-${task.status}`}>
                                                    {getStatusLabel(task.status)}
                                                </span>

                                                <select
                                                    className="task-status-select"
                                                    value={task.status}
                                                    disabled={updatingTaskId === task.id}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            task.id,
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="pending">
                                                        Pending
                                                    </option>

                                                    <option value="in_progress">
                                                        In Progress
                                                    </option>

                                                    <option value="completed">
                                                        Completed
                                                    </option>

                                                </select>

                                            </div>

                                        </div>

                                        {/* Task Details */}
                                        <div className="task-card-details">

                                            <span>
                                                <CalendarDays size={15} />

                                                {isOverdue(
                                                    task.due_date,
                                                    task.status
                                                ) ? (
                                                    <strong className="task-overdue">
                                                        Overdue: {formatDate(task.due_date)}
                                                    </strong>
                                                ) : (
                                                    formatDate(task.due_date)
                                                )}
                                            </span>

                                            {task.owner && (
                                                <span>
                                                    <Circle size={7} />
                                                    Owner: {task.owner}
                                                </span>
                                            )}

                                            {task.project_name && (
                                                <span>
                                                    <FolderKanban size={15} />
                                                    {task.project_name}
                                                </span>
                                            )}

                                            {task.note_title && (
                                                <span>
                                                    <FileText size={15} />
                                                    {task.note_title}
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                ))}

                            </div>

                            {/* Pagination */}
                            <div className="tasks-pagination">

                                <div className="tasks-pagination-info">
                                    Showing {startIndex + 1}–{Math.min(
                                        startIndex + tasksPerPage,
                                        filteredTasks.length
                                    )} of {filteredTasks.length} tasks
                                </div>

                                <div className="tasks-pagination-controls">

                                    <button
                                        className="tasks-pagination-btn"
                                        onClick={() =>
                                            setCurrentPage((prev) =>
                                                Math.max(prev - 1, 1)
                                            )
                                        }
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft size={17} />
                                        Previous
                                    </button>

                                    <span className="tasks-page-number">
                                        Page {currentPage} of {totalPages}
                                    </span>

                                    <button
                                        className="tasks-pagination-btn"
                                        onClick={() =>
                                            setCurrentPage((prev) =>
                                                Math.min(prev + 1, totalPages)
                                            )
                                        }
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                        <ChevronRight size={17} />
                                    </button>

                                </div>

                            </div>

                        </>

                    )}

                </div>

            </main>

        </div>
    );
}

export default Tasks;
