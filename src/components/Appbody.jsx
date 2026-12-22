import React, { useState, useEffect, useRef } from 'react';
import initialTasks from '../data/tasks.json';

function Appbody() {
  // Toggle between Home screen (false) and Task UI screen (true)
  const [showTaskUI, setShowTaskUI] = useState(false);

  // Load saved JSON entries from localStorage or fallback to tasks.json
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('taskTracker_json_data');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  // Persist JSON array changes automatically
  useEffect(() => {
    localStorage.setItem('taskTracker_json_data', JSON.stringify(tasks));
  }, [tasks]);

  // Format today's date as YYYY-MM-DD in local time
  const getTodayISO = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().split('T')[0];
  };

  // State for Home view selected date & Form inputs
  const [selectedHomeDate, setSelectedHomeDate] = useState(getTodayISO());
  const [myDate, setMyDate] = useState(getTodayISO());
  const [myTime, setMyTime] = useState('09:00 AM');
  const [taskDescription, setTaskDescription] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState('');

  // State for Search Output Card visibility & results
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchOutput, setShowSearchOutput] = useState(false);
  const searchOutputRef = useRef(null);

  // State for View Task textarea & modal confirmation
  const [viewTaskText, setViewTaskText] = useState('');
  const [showViewTextarea, setShowViewTextarea] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Live Active Calendar Month/Year state
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  // Close search output div when clicking anywhere outside the output container
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchOutputRef.current &&
        !searchOutputRef.current.contains(event.target) &&
        event.target.id !== 'search-task-btn'
      ) {
        setShowSearchOutput(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate dropdown date options (next 60 days + any existing task dates)
  const generateDateOptions = () => {
    const options = [];
    const base = new Date();
    for (let i = -7; i <= 60; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const offset = d.getTimezoneOffset();
      const localISO = new Date(d.getTime() - offset * 60000)
        .toISOString()
        .split('T')[0];
      options.push(localISO);
    }
    return options;
  };

  // Generate dropdown time options (every 30 minutes)
  const timeOptions = [
    '06:00 AM', '06:30 AM', '07:00 AM', '07:30 AM',
    '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
    '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
    '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM',
    '08:00 PM', '08:30 PM', '09:00 PM', '09:30 PM',
    '10:00 PM'
  ];

  // Parse YYYY-MM-DD safely into local Date parts
  const parseDateDetails = (isoString) => {
    const [year, month, day] = isoString.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    const fullFormattedDate = dateObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    return { dayOfWeek, dayNumber: day, fullFormattedDate };
  };

  // Tasks matching the active Home screen date
  const tasksForSelectedDate = tasks.filter((item) => item.date === selectedHomeDate);
  const { dayOfWeek, dayNumber, fullFormattedDate } = parseDateDetails(selectedHomeDate);

  // Helper to format a task list for the View Task textarea
  const formatTasksForTextarea = (taskList) => {
    if (!taskList.length) {
      return 'No saved tasks found in tasks.json.';
    }
    return taskList
      .map(
        (t, index) =>
          `${index + 1}. [ID: ${t.id}] ${t.date} at ${t.time} - ${t.description}`
      )
      .join('\n\n');
  };

  // Add Task to JSON Object Array
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!myDate || !myTime || !taskDescription.trim()) {
      alert('All fields (Date, Time, and Task Description) are required.');
      return;
    }

    const newEntry = {
      id: Date.now().toString(),
      date: myDate,
      time: myTime,
      description: taskDescription.trim(),
    };

    const updatedTasks = [...tasks, newEntry];
    setTasks(updatedTasks);
    setSelectedHomeDate(myDate);
    setTaskDescription('');
    if (showViewTextarea) {
      setViewTaskText(formatTasksForTextarea(updatedTasks));
    }
    alert('Task saved to JSON storage!');
  };

  // Clear textarea input
  const handleClearTask = () => {
    setTaskDescription('');
    setSelectedTaskId('');
  };

  // Task 1: Retrieve all saved tasks (from tasks.json + state) and show in scrollable textarea
  const handleViewTask = () => {
    const mergedMap = new Map();
    [...initialTasks, ...tasks].forEach((item) => {
      mergedMap.set(item.id, item);
    });
    const allTasks = Array.from(mergedMap.values());

    setViewTaskText(formatTasksForTextarea(allTasks));
    setShowViewTextarea(true);
  };

  // Task 2: Open confirmation modal instead of deleting immediately
  const handleDeleteTask = () => {
    if (!selectedTaskId) {
      alert('Please select a task from the Search results or View Task list before clicking Delete Task.');
      return;
    }
    setShowDeleteModal(true);
  };

  // Confirmed via "OK" in modal
  const confirmDeleteTask = () => {
    const remaining = tasks.filter((item) => item.id !== selectedTaskId);
    setTasks(remaining);
    setSearchResults((prev) => prev.filter((item) => item.id !== selectedTaskId));
    setViewTaskText(formatTasksForTextarea(remaining));

    setSelectedTaskId('');
    setTaskDescription('');
    setShowDeleteModal(false);
  };

  // Populate form when clicking a search result or View Task list item
  const handleSelectSearchResult = (task) => {
    setSelectedTaskId(task.id);
    setMyDate(task.date);
    setMyTime(task.time);
    setTaskDescription(task.description);
    setSelectedHomeDate(task.date);
  };

  // Calendar Rendering Logic
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  const monthName = currentCalendarDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayISO = getTodayISO();

  const changeMonth = (offset) => {
    setCurrentCalendarDate(new Date(year, month + offset, 1));
  };

  const renderCalendarCells = () => {
    const cells = [];
    for (let blank = 0; blank < firstDayIndex; blank++) {
      cells.push(<div key={`blank-${blank}`} className="p-2"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellISO = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = cellISO === todayISO;
      const isSelected = cellISO === selectedHomeDate;
      const hasTasks = tasks.some((t) => t.date === cellISO);

      cells.push(
        <div
          key={cellISO}
          onClick={() => {
            setSelectedHomeDate(cellISO);
            setMyDate(cellISO);
          }}
          className={`calendar-cell ${isToday ? 'active-today' : ''} ${
            isSelected && !isToday ? 'selected-date' : ''
          }`}
        >
          <div>{day}</div>
          {hasTasks && <div className="task-dot" title="Task scheduled"></div>}
        </div>
      );
    }
    return cells;
  };

  return (
    <div>
      {/* =========================================================
          PHASE 1: HOME SCREEN (LANDING PAGE)
         ========================================================= */}
      {!showTaskUI && (
        <div>
          {/* Dynamic Output Control Card */}
          <div
            className="card border rounded-3 mb-3 mx-auto text-center shadow-sm"
            style={{ backgroundColor: 'lightblue', color: 'white' }}
          >
            <div className="card-header border-0 bg-transparent pt-3 pb-1">
              <div
                className="fw-bold text-uppercase"
                style={{ color: '#dc3545', fontSize: '0.95rem', letterSpacing: '1px' }}
              >
                {dayOfWeek}
              </div>
              <div
                className="fw-bold"
                style={{ color: '#212529', fontSize: '2.5rem', lineHeight: '1.1' }}
              >
                {dayNumber}
              </div>
              <div style={{ color: '#212529', fontSize: '0.95rem' }}>{fullFormattedDate}</div>
            </div>

            <div className="card-body pt-2 pb-3">
              {tasksForSelectedDate.length === 0 ? (
                <div
                  className="p-3 rounded-3 mx-auto"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', color: '#212529', maxWidth: '500px' }}
                >
                  <p className="m-0 fw-semibold">
                    {dayOfWeek}, {fullFormattedDate} &bull; {myTime}
                  </p>
                  <p className="m-0 mt-1 text-muted">No task for this date.</p>
                </div>
              ) : (
                <div className="mx-auto" style={{ maxWidth: '500px' }}>
                  {tasksForSelectedDate.map((task) => (
                    <div
                      key={task.id}
                      className="p-2 mb-2 rounded-3 text-start shadow-sm"
                      style={{ backgroundColor: '#ffffff', color: '#212529' }}
                    >
                      <div className="fw-bold text-primary" style={{ fontSize: '0.85rem' }}>
                        REMINDER &bull; {task.time}
                      </div>
                      <p className="m-0 mt-1">{task.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Active Full-Month Calendar Card */}
          <div className="card border rounded-3 mb-3 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <button
                  type="button"
                  className="btn btn-sm btn-primary rounded-3"
                  onClick={() => changeMonth(-1)}
                >
                  &laquo; Prev
                </button>
                <h5 className="m-0 fw-bold text-dark">{monthName}</h5>
                <button
                  type="button"
                  className="btn btn-sm btn-primary rounded-3"
                  onClick={() => changeMonth(1)}
                >
                  Next &raquo;
                </button>
              </div>

              <div className="calendar-grid mb-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="calendar-day-header">
                    {day}
                  </div>
                ))}
              </div>

              <div className="calendar-grid">{renderCalendarCells()}</div>
            </div>
          </div>

          {/* Right-Justified "Open Task" Button */}
          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-primary border rounded-3 px-4 py-2 fw-bold"
              style={{ backgroundColor: '#0d6efd', color: 'white' }}
              onClick={() => setShowTaskUI(true)}
            >
              Open Task
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          PHASE 2 & 3: MAIN TASK ENTRY & SEARCH USER INTERFACE
         ========================================================= */}
      {showTaskUI && (
        <div
          className="card border rounded-3 p-4 shadow-sm"
          style={{ backgroundColor: 'lightblue', color: 'white' }}
        >
          <div className="card-body">
            <form onSubmit={handleAddTask} className="text-center">
              {/* Select Dropdown Date */}
              <div className="mb-3 mx-auto" style={{ maxWidth: '420px' }}>
                <label htmlFor="dateSelect" className="form-label fw-bold text-dark">
                  Select Date *
                </label>
                <select
                  id="dateSelect"
                  className="form-select text-center border rounded-3"
                  value={myDate}
                  onChange={(e) => {
                    setMyDate(e.target.value);
                    setSelectedHomeDate(e.target.value);
                  }}
                  required
                >
                  <option value="">-- Choose a Date --</option>
                  {generateDateOptions().map((dateStr) => (
                    <option key={dateStr} value={dateStr}>
                      {dateStr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Dropdown Time */}
              <div className="mb-3 mx-auto" style={{ maxWidth: '420px' }}>
                <label htmlFor="timeSelect" className="form-label fw-bold text-dark">
                  Select Time *
                </label>
                <select
                  id="timeSelect"
                  className="form-select text-center border rounded-3"
                  value={myTime}
                  onChange={(e) => setMyTime(e.target.value)}
                  required
                >
                  <option value="">-- Choose a Time --</option>
                  {timeOptions.map((timeStr) => (
                    <option key={timeStr} value={timeStr}>
                      {timeStr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Task Description TextArea with Optional "X" Clear Button */}
              <div className="mb-4 mx-auto" style={{ maxWidth: '500px' }}>
                <label htmlFor="taskDesc" className="form-label fw-bold text-dark">
                  Task Description *
                </label>
                <div className="textarea-wrapper">
                  {taskDescription && (
                    <button
                      type="button"
                      className="clear-x-btn"
                      title="Clear text"
                      onClick={handleClearTask}
                    >
                      &times;
                    </button>
                  )}
                  <textarea
                    id="taskDesc"
                    rows="4"
                    className="form-control border rounded-3 pe-4"
                    placeholder="Enter task Description"
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    required
                  ></textarea>
                </div>
                {selectedTaskId && (
                  <small className="text-dark d-block mt-1">
                    Selected Record ID: <strong>{selectedTaskId}</strong>
                  </small>
                )}
              </div>

              {/* Row 1 Buttons: Add Task, Clear Task, Delete Task */}
              <div className="d-flex justify-content-center gap-2 flex-wrap mb-3">
                <button
                  type="submit"
                  className="btn btn-primary border rounded-3 px-3 fw-semibold"
                  style={{ color: 'white' }}
                >
                  Add Task
                </button>
                <button
                  type="button"
                  className="btn btn-primary border rounded-3 px-3 fw-semibold"
                  style={{ color: 'white' }}
                  onClick={handleClearTask}
                >
                  Clear Task
                </button>
                <button
                  type="button"
                  className="btn btn-primary border rounded-3 px-3 fw-semibold"
                  style={{ color: 'white' }}
                  onClick={handleDeleteTask}
                >
                  Delete Task
                </button>
              </div>

              {/* Row 2 Buttons: View Task, Exit */}
              <div className="d-flex justify-content-center gap-2 flex-wrap">
                <button
                  id="search-task-btn"
                  type="button"
                  className="btn btn-primary border rounded-3 px-4 fw-semibold"
                  style={{ color: 'white' }}
                  onClick={handleViewTask}
                >
                  View Task
                </button>
                <button
                  type="button"
                  className="btn btn-primary border rounded-3 px-4 fw-semibold"
                  style={{ color: 'white' }}
                  onClick={() => {
                    setShowSearchOutput(false);
                    setShowViewTextarea(false);
                    setShowDeleteModal(false);
                    setShowTaskUI(false);
                  }}
                >
                  Exit
                </button>
              </div>
            </form>

            {/* Task 1: Scrollable Textarea Output of All Saved Tasks */}
            {showViewTextarea && (
              <div className="mt-4 mx-auto text-start" style={{ maxWidth: '520px' }}>
                <label htmlFor="viewTasksTextarea" className="form-label fw-bold text-dark">
                  All Saved Tasks (tasks.json)
                </label>
                <textarea
                  id="viewTasksTextarea"
                  rows="6"
                  readOnly
                  className="form-control border rounded-3 bg-white text-dark"
                  style={{ overflowY: 'auto', resize: 'vertical' }}
                  value={viewTaskText}
                />

                {tasks.length > 0 && (
                  <div className="mt-2">
                    <small className="text-dark fw-semibold d-block mb-1">
                      Click a task below to select it for Delete Task:
                    </small>
                    <div className="list-group" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                      {tasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => handleSelectSearchResult(task)}
                          className={`list-group-item list-group-item-action text-start ${
                            selectedTaskId === task.id ? 'active' : ''
                          }`}
                        >
                          <strong>{task.date}</strong> ({task.time}) — {task.description}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Scrollable Search Output Card (Dismisses when clicking outside) */}
            {showSearchOutput && (
              <div
                ref={searchOutputRef}
                className="card border rounded-3 mt-4 mx-auto shadow"
                style={{ maxWidth: '520px' }}
              >
                <div className="card-header bg-primary text-white fw-bold d-flex justify-content-between">
                  <span>Search Results ({searchResults.length})</span>
                  <small>Click a record to select for Delete</small>
                </div>
                <div className="card-body scrollable-output text-start">
                  {searchResults.length === 0 ? (
                    <p className="text-muted m-0">No matching tasks found in JSON records.</p>
                  ) : (
                    searchResults.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleSelectSearchResult(item)}
                        className={`p-2 mb-2 border rounded-3 ${
                          selectedTaskId === item.id ? 'border-primary bg-light' : ''
                        }`}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex justify-content-between">
                          <strong className="text-primary">
                            {item.date} at {item.time}
                          </strong>
                          <span className="badge bg-secondary">ID: {item.id}</span>
                        </div>
                        <p className="m-0 mt-1 text-dark">{item.description}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Task 2: Delete Confirmation Modal (Cancel / OK) */}
      {showDeleteModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content border rounded-3">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title fw-bold">Confirm Delete</h5>
              </div>
              <div className="modal-body text-dark text-center">
                <p className="m-0 fw-semibold">This task will be permanently deleted</p>
              </div>
              <div className="modal-footer justify-content-center gap-2">
                <button
                  type="button"
                  className="btn btn-secondary rounded-3 px-4"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary rounded-3 px-4"
                  onClick={confirmDeleteTask}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Appbody;