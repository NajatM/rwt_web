
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, ExternalLink, X,
  Search, Bookmark, Link2, Globe,
  LayoutDashboard, BookmarkCheck, Tags, Menu
} from "lucide-react";
import "./App.css";

interface Bookmark {
  id: number;
  title: string;
  url: string;
  note: string;
  tags: string[];
  created_at?: string;
}

function App() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filterTag, setFilterTag] = useState("All");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function fetchBookmarks() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/bookmarks");

      if (!response.ok) {
        throw new Error("Failed to load bookmarks");
      }

      setBookmarks(await response.json());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookmarks();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tags.length === 0) {
      setError("Please enter at least one tag.");
      return;
    }

    try {
      const response = await fetch(
        editingId === null
          ? "/api/bookmarks"
          : `/api/bookmarks/${editingId}`,
        {
          method: editingId === null ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            url,
            note,
            tags
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save bookmark");
      }

      cancelEdit();
      await fetchBookmarks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  function handleEdit(bookmark: Bookmark) {
    setTitle(bookmark.title);
    setUrl(bookmark.url);
    setNote(bookmark.note || "");
    setTagsInput(bookmark.tags.join(", "));
    setEditingId(bookmark.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: number) {
    if (
      !window.confirm(
        "Are you sure you want to delete this bookmark?"
      )
    ) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`/api/bookmarks/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete bookmark");
      }

      await fetchBookmarks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  function cancelEdit() {
    setTitle("");
    setUrl("");
    setNote("");
    setTagsInput("");
    setEditingId(null);
  }

  function navigateTo(section: string) {
    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    setSidebarOpen(false);
  }

  const tags = [
    "All",
    ...new Set(bookmarks.flatMap((item) => item.tags))
  ];

  const filteredBookmarks = bookmarks.filter((item) => {
    const matchesTag =
      filterTag === "All" || item.tags.includes(filterTag);

    const query = search.toLowerCase().trim();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.url.toLowerCase().includes(query) ||
      item.note.toLowerCase().includes(query) ||
      item.tags.some((tag) =>
        tag.toLowerCase().includes(query)
      );

    return matchesTag && matchesSearch;
  });

  function getFavicon(link: string) {
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(link).hostname}&sz=64`;
    } catch {
      return "";
    }
  }

  return (
    <div className="app-shell">

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <a className="sidebar-brand" href="/">
          <span className="brand-icon">
            <Bookmark size={22} />
          </span>
          <span>
            Save<span className="brand-accent">It.</span>
          </span>
        </a>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          <button
            className="sidebar-link active"
            onClick={() => navigateTo("dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className="sidebar-link"
            onClick={() => navigateTo("bookmark-form")}
          >
            <Plus size={19} />
            <span>Add Bookmark</span>
          </button>

          <button
            className="sidebar-link"
            onClick={() => {
              setFilterTag("All");
              navigateTo("library");
            }}
          >
            <BookmarkCheck size={19} />
            <span>All Bookmarks</span>
          </button>

          <button
            className="sidebar-link"
            onClick={() => navigateTo("library")}
          >
            <Tags size={19} />
            <span>Categories</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Bookmark size={20} />
            <p>Your favorite links, organized in one place.</p>
          </div>
          <span className="sidebar-version">SaveIt. © 2026</span>
        </div>
      </aside>

      <main className="app-container app-main">

        <header className="mobile-header">
          <button
            className="mobile-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={23} />
          </button>

          <span className="mobile-brand">
            Save<span className="brand-accent">It.</span>
          </span>

          <span className="mobile-header-caption">
            YOUR LINK LIBRARY
          </span>
        </header>

        <div id="dashboard">
          <section className="hero-section">
            <div className="hero-content">
              <span className="eyebrow">
                YOUR DIGITAL COLLECTION
              </span>

              <h1>
                Your saved links,
                <br />
                all in one place.
              </h1>

              <p>
                Keep your favorite websites organized and always within reach.
              </p>
            </div>

            <div className="hero-art" aria-hidden="true">
              <div className="hero-decoration decoration-one" />
              <div className="hero-decoration decoration-two" />

              <div className="hero-laptop">
                <div className="laptop-screen">
                  <div className="laptop-topbar">
                    <span />
                    <span />
                    <span />
                    <b>SaveIt.</b>
                  </div>

                  <div className="laptop-content">
                    <div className="laptop-sidebar">
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>

                    <div className="laptop-library">
                      <div className="laptop-heading" />
                      <div className="laptop-subheading" />

                      <div className="laptop-bookmarks">
                        <div><Bookmark size={15} /></div>
                        <div><Globe size={15} /></div>
                        <div><Link2 size={15} /></div>
                      </div>

                      <div className="laptop-lines">
                        <i />
                        <i />
                        <i />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="laptop-base" />
              </div>

              <div className="hero-floating-card">
                <span><Bookmark size={17} /></span>
                <div>
                  <strong>Saved!</strong>
                  <small>Your links are organized</small>
                </div>
              </div>

              <span className="hero-spark spark-one">✦</span>
              <span className="hero-spark spark-two">✧</span>
            </div>
          </section>

          <section className="stats-row">
            <div className="stat-card">
              <span className="stat-icon">
                <Bookmark size={19} />
              </span>

              <div>
                <strong>{bookmarks.length}</strong>
                <span>Saved links</span>
              </div>
            </div>

            <div className="stat-card">
              <span className="stat-icon">
                <Link2 size={19} />
              </span>

              <div>
                <strong>
                  {
                    new Set(
                      bookmarks.flatMap((item) => item.tags)
                    ).size
                  }
                </strong>
                <span>Categories</span>
              </div>
            </div>
          </section>
        </div>

        <section className="form-card" id="bookmark-form">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                {editingId === null
                  ? "ADD SOMETHING NEW"
                  : "UPDATE YOUR LINK"}
              </span>

              <h2>
                {editingId === null
                  ? "Save a bookmark"
                  : "Edit bookmark"}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">

              <label>
                Website name
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Google"
                  required
                />
              </label>

              <label>
                Website URL
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  required
                />
              </label>

              <label>
                Note
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write a short note (optional)"
                />
              </label>

              <label>
                Tags
                <input
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. Technology, Learning, Work"
                  required
                />
              </label>

            </div>

            <div className="form-actions">
              <button className="primary-button" type="submit">
                <Plus size={18} />
                {editingId === null
                  ? "Save bookmark"
                  : "Save changes"}
              </button>

              {editingId !== null && (
                <button
                  className="secondary-button"
                  type="button"
                  onClick={cancelEdit}
                >
                  <X size={17} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {error && (
          <div className="error-message">{error}</div>
        )}

        <section className="list-section" id="library">
          <div className="list-header">
            <div>
              <span className="section-kicker">YOUR LIBRARY</span>
              <h2>Explore your links</h2>
              <p>Everything useful, neatly collected.</p>
            </div>

            <span className="collection-count">
              {filteredBookmarks.length} links
            </span>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={19} />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your bookmarks..."
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <label className="filter-control">
              <span>Category</span>

              <select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
              >
                {tags.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading ? (
            <p className="status-message">
              Loading your collection...
            </p>
          ) : filteredBookmarks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Bookmark size={30} />
              </span>

              <h3>
                {bookmarks.length === 0
                  ? "Your library is waiting"
                  : "No links found"}
              </h3>

              <p>
                {bookmarks.length === 0
                  ? "Save your first favorite website and it will appear here."
                  : "Try another search or category."}
              </p>
            </div>
          ) : (
            <div className="bookmark-grid">
              {filteredBookmarks.map((bookmark) => (
                <article
                  className="bookmark-card"
                  key={bookmark.id}
                >
                  <div className="card-top">
                    <div className="site-icon">
                      <img
                        src={getFavicon(bookmark.url)}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <Globe size={20} />
                    </div>

                    <div className="card-actions">
                      <button
                        type="button"
                        className="icon-button"
                        title="Edit"
                        onClick={() => handleEdit(bookmark)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="icon-button delete-button"
                        title="Delete"
                        onClick={() => handleDelete(bookmark.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <h3>{bookmark.title}</h3>

                  <p className="card-url">{bookmark.url}</p>

                  {bookmark.note && (
                    <p>{bookmark.note}</p>
                  )}

                  <div className="bookmark-tags">
                    {bookmark.tags.map((tag) => (
                      <span
                        className="tag-badge"
                        key={tag}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noreferrer"
                    className="visit-link"
                  >
                    Visit website <ExternalLink size={15} />
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="app-footer">
          <span>SaveIt.</span>
          <span>A little home for your favorite links.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
