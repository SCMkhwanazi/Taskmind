import { useEffect, useState } from "react";
import {
    Brain,
    LayoutDashboard,
    FileText,
    CheckSquare,
    CalendarDays,
    FolderKanban,
    Settings,
    LogOut,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    FilePlus
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

const Notes = () => {
    const { user, logout } = useAuth();

    const [notes, setNotes] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [saving, setSaving] = useState(false);

    // AI states: processing is tracked separately for each note
    const [processingNotes, setProcessingNotes] = useState({});
    const [aiResults, setAiResults] = useState({});
    const [aiError, setAiError] = useState("");

    // Task review and saving states
    const [savingTasks, setSavingTasks] = useState(false);
    const [taskSaveMessages, setTaskSaveMessages] = useState({});

    const [formData, setFormData] = useState({
        title: "",
        originalContent: "",
        projectId: ""
    });

    // Fetch notes and projects
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [notesResponse, projectsResponse] = await Promise.all([
                API.get("/notes"),
                API.get("/projects")
            ]);

            setNotes(notesResponse.data.notes || []);
            setProjects(projectsResponse.data.projects || []);

        } catch (err) {
            console.error("Notes loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load notes."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Open create modal
    const openCreateModal = () => {
        setEditingNote(null);

        setFormData({
            title: "",
            originalContent: "",
            projectId: ""
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // Open edit modal
    const openEditModal = (note) => {
        setEditingNote(note);

        setFormData({
            title: note.title,
            originalContent: note.original_content,
            projectId: note.project_id || ""
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // Handle form changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Create or update note
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !formData.title.trim() ||
            !formData.originalContent.trim()
        ) {
            setError("Note title and content are required.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                title: formData.title.trim(),
                originalContent: formData.originalContent.trim(),
                projectId: formData.projectId || null
            };

            if (editingNote) {
                await API.put(
                    `/notes/${editingNote.id}`,
                    payload
                );

                setSuccess("Note updated successfully.");

                // Clear old AI results when note content changes
                setAiResults((prev) => {
                    const updated = { ...prev };
                    delete updated[editingNote.id];
                    return updated;
                });

            } else {
                await API.post("/notes", payload);

                setSuccess("Note created successfully.");
            }

            setShowModal(false);

            await fetchData();

        } catch (err) {
            console.error("Note save error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save note."
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete note
    const handleDelete = async (noteId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this note?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/notes/${noteId}`);

            setSuccess("Note deleted successfully.");

            setAiResults((prev) => {
                const updated = { ...prev };
                delete updated[noteId];
                return updated;
            });

            setProcessingNotes((prev) => {
                const updated = { ...prev };
                delete updated[noteId];
                return updated;
            });

            await fetchData();

        } catch (err) {
            console.error("Note delete error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete note."
            );
        }
    };

    // Generate AI summary and extract action items
    const handleGenerateAI = async (noteId) => {
        // Prevent duplicate requests for the same note
        if (processingNotes[noteId]) return;

        try {
            setProcessingNotes((prev) => ({
                ...prev,
                [noteId]: true
            }));

            setAiError("");
            setError("");
            setSuccess("");

            const response = await API.post(
                `/notes/${noteId}/process-ai`
            );

            setAiResults((prev) => ({
                ...prev,
                [noteId]: {
                    summary: response.data.summary,
                    actionItems: response.data.actionItems.map(
                        (task, index) => ({
                            ...task,
                            selected: true,
                            saved: false,
                            reviewId: `${Date.now()}-${index}`
                        })
                    )
                }
            }));

            setSuccess("AI processing completed successfully.");

            setTaskSaveMessages((prev) => ({
                ...prev,
                [noteId]: ""
            }));

            await fetchData();

        } catch (err) {
            console.error("AI processing error:", err);

            setAiError(
                err.response?.data?.message ||
                "Unable to process this note with AI. Please try again later."
            );

        } finally {
            setProcessingNotes((prev) => ({
                ...prev,
                [noteId]: false
            }));
        }
    };

    // Update an AI-generated action item
    const handleAIItemChange = (
        noteId,
        reviewId,
        field,
        value
    ) => {
        setAiResults((prev) => ({
            ...prev,
            [noteId]: {
                ...prev[noteId],
                actionItems: prev[noteId].actionItems.map((task) =>
                    task.reviewId === reviewId
                        ? {
                            ...task,
                            [field]: value,

                            // A manually entered date is explicit
                            ...(field === "dueDate"
                                ? {
                                    dueDateSource: value
                                        ? "explicit"
                                        : "none"
                                }
                                : {})
                        }
                        : task
                )
            }
        }));
    };

    // Save selected action items as tasks
    const handleSaveTasks = async (note) => {
        const selectedTasks = (
            aiResults[note.id]?.actionItems || []
        ).filter((task) => task.selected && !task.saved);

        if (selectedTasks.length === 0) {
            setTaskSaveMessages((prev) => ({
                ...prev,
                [note.id]: "Select at least one unsaved task."
            }));
            return;
        }

        if (selectedTasks.some((task) => !task.title.trim())) {
            setTaskSaveMessages((prev) => ({
                ...prev,
                [note.id]: "Every selected task must have a title."
            }));
            return;
        }

        try {
            setSavingTasks(true);

            setTaskSaveMessages((prev) => ({
                ...prev,
                [note.id]: ""
            }));

            let savedCount = 0;

            for (const task of selectedTasks) {
                await API.post("/tasks", {
                    noteId: note.id,
                    projectId: note.project_id || null,
                    title: task.title.trim(),
                    description: task.description || "",
                    owner: task.owner?.trim() || null,
                    dueDate: task.dueDate || null,
                    dueDateSource: task.dueDate
                        ? task.dueDateSource
                        : "none",
                    priority: task.priority
                });

                // Mark successfully saved task
                setAiResults((prev) => ({
                    ...prev,
                    [note.id]: {
                        ...prev[note.id],
                        actionItems: prev[note.id].actionItems.map(
                            (item) =>
                                item.reviewId === task.reviewId
                                    ? {
                                        ...item,
                                        saved: true,
                                        selected: false
                                    }
                                    : item
                        )
                    }
                }));

                savedCount++;
            }

            setTaskSaveMessages((prev) => ({
                ...prev,
                [note.id]: `${savedCount} task(s) saved successfully.`
            }));

        } catch (err) {
            console.error("Task saving error:", err);

            setTaskSaveMessages((prev) => ({
                ...prev,
                [note.id]:
                    err.response?.data?.message ||
                    "Unable to save all selected tasks. You can retry the remaining tasks."
            }));

        } finally {
            setSavingTasks(false);
        }
    };

    // Search notes
    const filteredNotes = notes.filter((note) =>
        `${note.title} ${note.original_content} ${note.project_name || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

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

                    <p className="sidebar-label">MENU</p>

                    <a href="/dashboard" className="sidebar-link">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </a>

                    <a href="/notes" className="sidebar-link active">
                        <FileText size={19} />
                        My Notes
                    </a>

                    <a href="/tasks" className="sidebar-link">
                        <CheckSquare size={19} />
                        My Tasks
                    </a>

                    <a href="/projects" className="sidebar-link">
                        <FolderKanban size={19} />
                        Projects
                    </a>

                    <a href="/planner" className="sidebar-link">
                        <CalendarDays size={19} />
                        Daily Planner
                    </a>

                    <p className="sidebar-label sidebar-bottom-label">
                        ACCOUNT
                    </p>

                    <a href="/settings" className="sidebar-link">
                        <Settings size={19} />
                        Settings
                    </a>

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
                        onClick={logout}
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                <header className="dashboard-header">

                    <div>
                        <h2>My Notes</h2>

                        <p>
                            Capture your thoughts and keep everything organised.
                        </p>
                    </div>

                    <button
                        className="btn btn-primary dashboard-create-btn"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        New Note
                    </button>

                </header>

                {/* Messages */}
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                {aiError && (
                    <div className="alert alert-danger">
                        {aiError}
                    </div>
                )}

                {/* Notes Summary */}
                <div className="notes-summary">
                    <div>
                        <h5>{notes.length}</h5>
                        <p>Total Notes</p>
                    </div>

                    <FileText size={35} />
                </div>

                {/* Search */}
                <div className="notes-toolbar">

                    <div className="notes-search">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search your notes..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <span className="notes-count">
                        {filteredNotes.length} Notes
                    </span>

                </div>

                {/* Notes */}
                {loading ? (

                    <div className="projects-loading">
                        Loading notes...
                    </div>

                ) : filteredNotes.length === 0 ? (

                    <div className="projects-empty">

                        <FilePlus size={45} />

                        <h4>
                            {search ? "No matching notes" : "No notes yet"}
                        </h4>

                        <p>
                            {search
                                ? "Try searching for something else."
                                : "Create your first note to start organising your thoughts."}
                        </p>

                        {!search && (
                            <button
                                className="btn btn-primary"
                                onClick={openCreateModal}
                            >
                                <Plus size={18} />
                                Create Note
                            </button>
                        )}

                    </div>

                ) : (

                    <div className="notes-grid">

                        {filteredNotes.map((note) => (

                            <div className="note-card" key={note.id}>

                                <div className="note-card-heading">

                                    <div className="note-card-icon">
                                        <FileText size={22} />
                                    </div>

                                    <div className="note-actions">

                                        <button
                                            onClick={() => openEditModal(note)}
                                            title="Edit note"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            onClick={() => handleDelete(note.id)}
                                            title="Delete note"
                                            className="delete-note-btn"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>

                                </div>

                                <h4>{note.title}</h4>

                                <p className="note-preview">
                                    {note.original_content}
                                </p>

                                <div className="note-card-footer">

                                    {note.project_name ? (
                                        <span
                                            className="note-project"
                                            style={{
                                                color: note.project_color,
                                                borderColor: note.project_color
                                            }}
                                        >
                                            {note.project_name}
                                        </span>
                                    ) : (
                                        <span className="note-no-project">
                                            No project
                                        </span>
                                    )}

                                    <small>
                                        {new Date(
                                            note.created_at
                                        ).toLocaleDateString("en-ZA")}
                                    </small>

                                </div>

                                {/* Generate AI Button */}
                                <div className="note-ai-action">

                                    <button
                                        className="btn btn-primary"
                                        onClick={() => handleGenerateAI(note.id)}
                                        disabled={!!processingNotes[note.id]}
                                    >
                                        <Brain size={17} />

                                        {processingNotes[note.id]
                                            ? "Processing..."
                                            : "Generate AI Summary"}
                                    </button>

                                </div>

                                {/* AI Results */}
                                {aiResults[note.id] && (

                                    <div className="note-ai-results">

                                        {/* Summary */}
                                        <div className="note-ai-summary">

                                            <h5>
                                                <Brain size={18} />
                                                AI Summary
                                            </h5>

                                            <p>
                                                {aiResults[note.id].summary}
                                            </p>

                                        </div>

                                        {/* Action Items */}
                                        <div className="note-ai-tasks">

                                            <h5>Review Action Items</h5>

                                            {aiResults[note.id].actionItems.length === 0 ? (

                                                <p>
                                                    No actionable tasks were identified.
                                                </p>

                                            ) : (

                                                <>

                                                    {aiResults[note.id].actionItems.map((task) => (

                                                        <div
                                                            className="note-ai-task"
                                                            key={task.reviewId}
                                                        >

                                                            <div className="note-ai-task-selection">

                                                                <input
                                                                    type="checkbox"
                                                                    checked={task.selected}
                                                                    disabled={task.saved}
                                                                    onChange={(e) =>
                                                                        handleAIItemChange(
                                                                            note.id,
                                                                            task.reviewId,
                                                                            "selected",
                                                                            e.target.checked
                                                                        )
                                                                    }
                                                                />

                                                                <strong>
                                                                    {task.saved
                                                                        ? "Saved"
                                                                        : task.title}
                                                                </strong>

                                                            </div>

                                                            <div className="mb-3">

                                                                <label className="form-label">
                                                                    Task Title
                                                                </label>

                                                                <input
                                                                    type="text"
                                                                    className="form-control"
                                                                    value={task.title}
                                                                    disabled={task.saved}
                                                                    onChange={(e) =>
                                                                        handleAIItemChange(
                                                                            note.id,
                                                                            task.reviewId,
                                                                            "title",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                />

                                                            </div>

                                                            <div className="mb-3">

                                                                <label className="form-label">
                                                                    Description
                                                                </label>

                                                                <textarea
                                                                    className="form-control"
                                                                    rows="2"
                                                                    value={task.description || ""}
                                                                    disabled={task.saved}
                                                                    onChange={(e) =>
                                                                        handleAIItemChange(
                                                                            note.id,
                                                                            task.reviewId,
                                                                            "description",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                />

                                                            </div>

                                                            <div className="mb-3">

                                                                <label className="form-label">
                                                                    Owner
                                                                </label>

                                                                <input
                                                                    type="text"
                                                                    className="form-control"
                                                                    value={task.owner || ""}
                                                                    disabled={task.saved}
                                                                    placeholder="Not specified"
                                                                    onChange={(e) =>
                                                                        handleAIItemChange(
                                                                            note.id,
                                                                            task.reviewId,
                                                                            "owner",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                />

                                                            </div>

                                                            <div className="mb-3">

                                                                <label className="form-label">
                                                                    Due Date
                                                                </label>

                                                                <input
                                                                    type="date"
                                                                    className="form-control"
                                                                    value={task.dueDate || ""}
                                                                    disabled={task.saved}
                                                                    onChange={(e) =>
                                                                        handleAIItemChange(
                                                                            note.id,
                                                                            task.reviewId,
                                                                            "dueDate",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                />

                                                            </div>

                                                            <div className="mb-3">

                                                                <label className="form-label">
                                                                    Priority
                                                                </label>

                                                                <select
                                                                    className="form-select"
                                                                    value={task.priority}
                                                                    disabled={task.saved}
                                                                    onChange={(e) =>
                                                                        handleAIItemChange(
                                                                            note.id,
                                                                            task.reviewId,
                                                                            "priority",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                >
                                                                    <option value="low">
                                                                        Low
                                                                    </option>

                                                                    <option value="medium">
                                                                        Medium
                                                                    </option>

                                                                    <option value="high">
                                                                        High
                                                                    </option>

                                                                    <option value="urgent">
                                                                        Urgent
                                                                    </option>

                                                                </select>

                                                            </div>

                                                            {task.saved && (
                                                                <small className="text-success">
                                                                    This task has been saved.
                                                                </small>
                                                            )}

                                                        </div>

                                                    ))}

                                                    <button
                                                        className="btn btn-primary mt-3"
                                                        onClick={() => handleSaveTasks(note)}
                                                        disabled={
                                                            savingTasks ||
                                                            !aiResults[note.id].actionItems.some(
                                                                (task) =>
                                                                    task.selected && !task.saved
                                                            )
                                                        }
                                                    >
                                                        {savingTasks
                                                            ? "Saving Tasks..."
                                                            : "Save Selected Tasks"}
                                                    </button>

                                                    {taskSaveMessages[note.id] && (
                                                        <p className="mt-3">
                                                            {taskSaveMessages[note.id]}
                                                        </p>
                                                    )}

                                                </>

                                            )}

                                        </div>

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </main>

            {/* Create / Edit Modal */}
            {showModal && (

                <div className="project-modal-overlay">

                    <div className="project-modal">

                        <div className="project-modal-header">

                            <div>
                                <h4>
                                    {editingNote
                                        ? "Edit Note"
                                        : "Create New Note"}
                                </h4>

                                <p>
                                    Capture your thoughts and ideas.
                                </p>
                            </div>

                            <button
                                className="modal-close-btn"
                                onClick={() => setShowModal(false)}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">

                                <label className="form-label">
                                    Note Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    placeholder="e.g. Team meeting notes"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="mb-3">

                                <label className="form-label">
                                    Project
                                </label>

                                <select
                                    name="projectId"
                                    className="form-select"
                                    value={formData.projectId}
                                    onChange={handleChange}
                                >
                                    <option value="">No Project</option>

                                    {projects.map((project) => (
                                        <option
                                            key={project.id}
                                            value={project.id}
                                        >
                                            {project.name}
                                        </option>
                                    ))}

                                </select>

                            </div>

                            <div className="mb-4">

                                <label className="form-label">
                                    Note Content
                                </label>

                                <textarea
                                    name="originalContent"
                                    className="form-control note-textarea"
                                    rows="8"
                                    placeholder="Start writing your notes here..."
                                    value={formData.originalContent}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="project-modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingNote
                                            ? "Save Changes"
                                            : "Create Note"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
};

export default Notes;
