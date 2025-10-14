import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { sortTasksByField } from "../../constants/constantFunctions";
import Header from "../Header/header";
import Task from "../Task/task";
import Paginate from "../Paginate/paginate";
import Loader from "../Loader/loader";
import { labels } from "../../constants/constants";

// Constants
const RECORDS_PER_PAGE = 10;
const API_BASE_URL = "http://127.0.0.1:8000";

// Custom hook for fetching tasks
const useTasks = () => {
  const [state, setState] = useState({
    allTasks: [],
    currentTasks: [],
    isLoaded: false,
    error: null,
    userDetails: {},
  });

  const fetchTasks = useCallback(async () => {
    try {
      const access = localStorage.getItem("access_token");
      if (!access) {
        throw new Error('No access token found');
      }

      const response = await fetch(`${API_BASE_URL}/tasks/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${access}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setState({
        allTasks: data.tasks || [],
        currentTasks: data.tasks || [],
        userDetails: data.user || {},
        isLoaded: true,
        error: null,
      });
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setState(prev => ({
        ...prev,
        isLoaded: true,
        error: error.message,
      }));
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return { ...state, refetch: fetchTasks };
};

// TaskTable Component
const TaskTable = ({
  tasks,
  currentPage,
  recordsPerPage,
  selectedTasksPerPage,
  showTitleCol,
  showStatusCol,
  showPriorityCol,
  onTaskSelect,
  onSelectAll,
  allSelected
}) => {
  const currentTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * recordsPerPage;
    return tasks.slice(startIndex, startIndex + recordsPerPage);
  }, [tasks, currentPage, recordsPerPage]);

  if (currentTasks.length === 0) {
    return (
      <TableRow>
        <TableCell colSpan={4} className="h-24 text-center">
          No tasks found.
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      {currentTasks.map(task => (
        <Task
          key={task.task_id}
          taskId={task.task_id}
          taskName={task.task_id}
          taskTag={task.label}
          taskTitle={task.title}
          taskStatus={task.status}
          taskPriority={task.priority}
          selectTask={() => onTaskSelect(task.task_id)}
          showTitleCol={showTitleCol}
          showStatusCol={showStatusCol}
          showPriorityCol={showPriorityCol}
          isCheckboxSelected={selectedTasksPerPage[currentPage]?.includes(task.task_id)}
          labels={labels}
        />
      ))}
    </>
  );
};

// Main Tasks Component
const ImprovedTasks = ({ navigate }) => {
  // State
  const [viewState, setViewState] = useState({
    showTitleCol: true,
    showStatusCol: true,
    showPriorityCol: true,
    currentPage: 1,
    recordsPerPage: RECORDS_PER_PAGE,
    searchInput: '',
    currentPriorities: [],
    currentStatuses: [],
    selectedTasksPerPage: {},
  });

  const { allTasks, currentTasks, isLoaded, userDetails, error, refetch } = useTasks();

  // Derived state
  const totalPages = useMemo(
    () => Math.ceil(currentTasks.length / viewState.recordsPerPage),
    [currentTasks.length, viewState.recordsPerPage]
  );

  // Handlers
  const handleSearch = useCallback((searchTerm) => {
    setViewState(prev => ({
      ...prev,
      searchInput: searchTerm,
      currentPage: 1, // Reset to first page on search
      currentTasks: searchTerm
        ? allTasks.filter(task => 
            task.title.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : allTasks,
    }));
  }, [allTasks]);

  const handlePageChange = useCallback((newPage) => {
    setViewState(prev => ({
      ...prev,
      currentPage: Math.max(1, Math.min(newPage, totalPages))
    }));
  }, [totalPages]);

  const handleTaskSelect = useCallback((taskId) => {
    setViewState(prev => {
      const isSelected = prev.selectedTasksPerPage[prev.currentPage]?.includes(taskId);
      const newSelected = isSelected
        ? prev.selectedTasksPerPage[prev.currentPage]?.filter(id => id !== taskId) || []
        : [...(prev.selectedTasksPerPage[prev.currentPage] || []), taskId];

      return {
        ...prev,
        selectedTasksPerPage: {
          ...prev.selectedTasksPerPage,
          [prev.currentPage]: newSelected,
        },
      };
    });
  }, []);

  // Render
  if (!isLoaded) {
    return <Loader />;
  }

  if (error) {
    return (
      <div className="p-4 text-red-600">
        Error loading tasks: {error}
      </div>
    );
  }

  return (
    <div className="overflow-hidden border shadow rounded-lg m-2 bg-background">
      <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
        <Header
          user={userDetails}
          searchText={handleSearch}
          searchTextValue={viewState.searchInput}
          showItemOneStatus={viewState.showTitleCol}
          setItemOneStatusFunc={() => setViewState(prev => ({ ...prev, showTitleCol: !prev.showTitleCol }))}
          showItemTwoStatus={viewState.showStatusCol}
          setItemTwoStatusFunc={() => setViewState(prev => ({ ...prev, showStatusCol: !prev.showStatusCol }))}
          showItemThreeStatus={viewState.showPriorityCol}
          setItemThreeStatusFunc={() => setViewState(prev => ({ ...prev, showPriorityCol: !prev.showPriorityCol }))}
          currentPriorities={viewState.currentPriorities}
          currentStatuses={viewState.currentStatuses}
          reset={() => setViewState(prev => ({ ...prev, currentPriorities: [], currentStatuses: [] }))}
          selectedOption={(priority) => {
            // Handle priority filter
            setViewState(prev => ({
              ...prev,
              currentPriorities: prev.currentPriorities.includes(priority)
                ? prev.currentPriorities.filter(p => p !== priority)
                : [...prev.currentPriorities, priority],
            }));
          }}
          addTask={() => navigate('/add')}
        />

        <div className="rounded-md border">
          <Table className="w-full caption-bottom text-sm">
            <TableHeader>
              <TableRow>
                <TableHead className="p-2">
                  <input
                    type="checkbox"
                    checked={viewState.currentPage in viewState.selectedTasksPerPage && 
                            currentTasks.length > 0 && 
                            currentTasks.every(task => 
                              viewState.selectedTasksPerPage[viewState.currentPage]?.includes(task.task_id)
                            )}
                    onChange={() => {
                      // Toggle select all on current page
                      const allSelected = currentTasks.every(task => 
                        viewState.selectedTasksPerPage[viewState.currentPage]?.includes(task.task_id)
                      );
                      
                      setViewState(prev => ({
                        ...prev,
                        selectedTasksPerPage: {
                          ...prev.selectedTasksPerPage,
                          [prev.currentPage]: allSelected
                            ? []
                            : currentTasks.map(task => task.task_id),
                        },
                      }));
                    }}
                  />
                  <span className="ml-2">Task</span>
                </TableHead>
                {viewState.showTitleCol && <TableHead>Title</TableHead>}
                {viewState.showStatusCol && <TableHead>Status</TableHead>}
                {viewState.showPriorityCol && <TableHead>Priority</TableHead>}
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TaskTable
                tasks={currentTasks}
                currentPage={viewState.currentPage}
                recordsPerPage={viewState.recordsPerPage}
                selectedTasksPerPage={viewState.selectedTasksPerPage}
                showTitleCol={viewState.showTitleCol}
                showStatusCol={viewState.showStatusCol}
                showPriorityCol={viewState.showPriorityCol}
                onTaskSelect={handleTaskSelect}
              />
            </TableBody>
          </Table>
        </div>

        <Paginate
          currentPage={viewState.currentPage}
          recordsPerPage={viewState.recordsPerPage}
          currentTasks={currentTasks}
          selectedTasks={viewState.selectedTasksPerPage[viewState.currentPage] || []}
          updateNoofRows={(rows) => setViewState(prev => ({ ...prev, recordsPerPage: rows }))}
          startingPage={() => setViewState(prev => ({ ...prev, currentPage: 1 }))}
          prevPage={() => handlePageChange(viewState.currentPage - 1)}
          nextPage={() => handlePageChange(viewState.currentPage + 1)}
          lastPage={() => handlePageChange(totalPages)}
        />
      </div>
    </div>
  );
};

ImprovedTasks.propTypes = {
  navigate: PropTypes.func.isRequired,
};

export default ImprovedTasks;
