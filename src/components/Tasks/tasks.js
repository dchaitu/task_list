import {useState, useEffect, useCallback} from "react";
import {useNavigate} from "react-router-dom";
import {sortTasksByField} from "../../constants/constantFunctions";
import Paginate from "../Paginate/paginate";
import Header from "../Header/header";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "../ui/table"
import TaskItem from "../TaskItem/taskItem";
import {labels, REST_API} from "../../constants/constants";
import {DropdownMenuColumn} from "../DropdownMenuColumn/dropdownMenuColumn";
import CheckboxComponent from "../CheckboxComponent/checkboxComponent";
import Loader from "../Loader/loader";

const Tasks = () => {
    const [searchInput, setSearchInput] = useState('');
    const [allTasks, setAllTasks] = useState([]);
    const [currentTasks, setCurrentTasks] = useState([]);
    const [showTitleCol, setShowTitleCol] = useState(true);
    const [showStatusCol, setShowStatusCol] = useState(true);
    const [showPriorityCol, setShowPriorityCol] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [recordsPerPage, setRecordsPerPage] = useState(10);
    const [currentPriorities, setCurrentPriorities] = useState([]);
    const [currentStatuses, setCurrentStatuses] = useState([]);
    const [selectedTasksPerPage, setSelectedTasksPerPage] = useState({});
    const [isLoaded, setIsLoaded] = useState(false);
    const [userDetails, setUserDetails] = useState({});

    const navigate = useNavigate();

    const handleTaskAdded = (newTask) => {
        setAllTasks(prevTasks => [newTask, ...prevTasks]);
        setCurrentTasks(prevTasks => [newTask, ...prevTasks]);
    };

    const fetchAllTasks = useCallback(async () => {
        try {
            const access = localStorage.getItem("access_token");
            const resp = await fetch(
                `${REST_API}/tasks/`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${access}`,
                    }
                },
            );

            if (!resp.ok) {
                console.log("Response Status:", resp.status);
            }

            const data = await resp.json();
            console.log("Fetched tasks: ", data);
            return data;
        } catch (error) {
            console.error("Fetch error: ", error.message);
            throw error;
        }
    }, []);

    useEffect(() => {
        const accessToken = localStorage.getItem('access_token');
        if (!accessToken) {
            navigate('/login');
        } else {
            fetchAllTasks().then(data => {
                setAllTasks(data.tasks);
                setCurrentTasks(data.tasks);
                setIsLoaded(true);
                setUserDetails(data.user);
            });
        }
    }, [navigate, fetchAllTasks]);

    useEffect(() => {
        let filteredTasks = allTasks;

        if (searchInput) {
            filteredTasks = filteredTasks.filter((task) => task["title"].toLowerCase().includes(searchInput.toLowerCase()));
        }

        if (currentPriorities.length > 0) {
            filteredTasks = filteredTasks.filter(task => currentPriorities.includes(task.priority));
        }

        if (currentStatuses.length > 0) {
            filteredTasks = filteredTasks.filter(task => currentStatuses.includes(task.status));
        }

        setCurrentTasks(filteredTasks);
        setCurrentPage(1);
    }, [searchInput, currentPriorities, currentStatuses, allTasks]);


    const sortTasksByFieldAsc = (tasks, field) => {
        const sortedTasks = sortTasksByField(tasks, field);
        setCurrentTasks([...sortedTasks]);
    };

    const sortTasksByFieldDescending = (tasks, field) => {
        const sortedTasks = sortTasksByField(tasks, field, false);
        setCurrentTasks([...sortedTasks]);
    };

    const showTitleColFunc = () => setShowTitleCol(prev => !prev);
    const showStatusColFunc = () => setShowStatusCol(prev => !prev);
    const showPriorityColFunc = () => setShowPriorityCol(prev => !prev);

    const nextPage = () => setCurrentPage(prev => prev + 1);
    const lastPage = () => {
        const totalPages = Math.ceil(currentTasks.length / recordsPerPage);
        setCurrentPage(totalPages);
    };
    const prevPage = () => {
        if (currentPage !== 1) {
            setCurrentPage(prev => prev - 1);
        }
    };
    const startingPage = () => setCurrentPage(1);

    const updateNoOfRows = (value) => setRecordsPerPage(value);

    const resetAllData = () => {
        setCurrentPriorities([]);
        setCurrentStatuses([]);
        setSearchInput('');
    };

    const clearPriorityFilter = () => setCurrentPriorities([]);
    const clearStatusFilter = () => setCurrentStatuses([]);

    const getCurrentPageTasks = useCallback(() => {
        const indexOfLastTask = currentPage * recordsPerPage;
        const indexOfFirstTask = indexOfLastTask - recordsPerPage;
        return currentTasks.slice(indexOfFirstTask, indexOfLastTask);
    }, [currentPage, recordsPerPage, currentTasks]);

    const getSelectedTask = (taskId) => {
        const isSelected = selectedTasksPerPage[currentPage]?.includes(taskId);
        const newSelectedTasksForPage = isSelected
            ? selectedTasksPerPage[currentPage]?.filter(id => id !== taskId)
            : [...(selectedTasksPerPage[currentPage] || []), taskId];

        setSelectedTasksPerPage({
            ...selectedTasksPerPage,
            [currentPage]: newSelectedTasksForPage,
        });
    };

    const selectAllTasksInCurrentPage = () => {
        const currentTasksOnPage = getCurrentPageTasks().map(task => task.task_id);
        const allSelectedOnPage = currentTasksOnPage.length > 0 && currentTasksOnPage.every(
            taskId => selectedTasksPerPage[currentPage]?.includes(taskId)
        );

        const newSelectedTasksForPage = allSelectedOnPage
            ? (selectedTasksPerPage[currentPage] || []).filter(taskId => !currentTasksOnPage.includes(taskId))
            : [...new Set([...(selectedTasksPerPage[currentPage] || []), ...currentTasksOnPage])];

        setSelectedTasksPerPage({
            ...selectedTasksPerPage,
            [currentPage]: newSelectedTasksForPage,
        });
    };

    const allSelectedForCurrentPage = () => {
        const currentTasksOnPage = getCurrentPageTasks().map(task => task.task_id);
        return currentTasksOnPage.length > 0 && currentTasksOnPage.every(taskId => selectedTasksPerPage[currentPage]?.includes(taskId));
    };

    const showItemPriorityFunc = (priorityLevel) => {
        setCurrentPriorities(prev => {
            const isPriorityIncluded = prev.includes(priorityLevel);
            return isPriorityIncluded
                ? prev.filter(p => p !== priorityLevel)
                : [...prev, priorityLevel];
        });
    };

    const showItemStatusFunc = (changeStatus) => {
        setCurrentStatuses(prev => {
            const isStatusIncluded = prev.includes(changeStatus);
            return isStatusIncluded
                ? prev.filter(s => s !== changeStatus)
                : [...prev, changeStatus];
        });
    };

    const countPriorities = (priority) => allTasks.filter(task => task.priority === priority).length;
    const countStatus = (status) => allTasks.filter(task => task.status === status).length;

    const hidePriorityColFunc = () => setShowPriorityCol(false);
    const hideTitleColFunc = () => setShowTitleCol(false);
    const hideStatusColFunc = () => setShowStatusCol(false);

    const addTask = () => navigate('/add');

    const onChangeSearchInput = event => setSearchInput(event.target.value);

    if (!isLoaded) {
        return <Loader />;
    }

    const displayTasks = getCurrentPageTasks();
    let colSpanSize = 3 + (showTitleCol ? 1 : 0) + (showStatusCol ? 1 : 0) + (showPriorityCol ? 1 : 0);

    return (
        <div className="overflow-hidden border shadow rounded-lg m-2 bg-background">
            <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
                <Header user={userDetails}
                        searchText={onChangeSearchInput}
                        searchTextValue={searchInput}
                        showItemOneStatus={showTitleCol} setItemOneStatusFunc={showTitleColFunc}
                        showItemTwoStatus={showStatusCol} setItemTwoStatusFunc={showStatusColFunc}
                        showItemThreeStatus={showPriorityCol} setItemThreeStatusFunc={showPriorityColFunc}
                        currentPriorities={currentPriorities}
                        currentStatuses={currentStatuses}
                        reset={resetAllData}
                        selectedOption={showItemPriorityFunc}
                        selectedStatusOption={showItemStatusFunc}
                        countStatusFunc={countStatus}
                        countPriorityFunc={countPriorities}
                        options={currentStatuses}
                        clearStatusFilter={clearStatusFilter}
                        clearPriorityFilter={clearPriorityFilter}
                        addTask={addTask}
                />

                <div className="rounded-md border">
                    <Table className="w-full caption-bottom text-sm">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="p-2">
                                    <CheckboxComponent id="task" checked={allSelectedForCurrentPage()}
                                                       onCheckedChange={selectAllTasksInCurrentPage}
                                                       text="Task"/>
                                </TableHead>
                                {showTitleCol && <TableHead>
                                    <div className="flex items-center space-x-2 w-1/2">
                                        <DropdownMenuColumn
                                            setItemOneStatusFunc={() => sortTasksByFieldAsc(currentTasks, "title")}
                                            setItemTwoStatusFunc={() => sortTasksByFieldDescending(currentTasks, "title")}
                                            setItemThreeStatusFunc={hideTitleColFunc}
                                            text="Title"/>
                                    </div>
                                </TableHead>}
                                {showStatusCol && <TableHead>
                                    <div className="flex items-center space-x-2 w-1/8">
                                        <DropdownMenuColumn
                                            setItemOneStatusFunc={() => sortTasksByFieldAsc(currentTasks, "status")}
                                            setItemTwoStatusFunc={() => sortTasksByFieldDescending(currentTasks, "status")}
                                            setItemThreeStatusFunc={hideStatusColFunc}
                                            text="Status"/>
                                    </div>
                                </TableHead>}
                                {showPriorityCol && <TableHead>
                                    <div className="flex items-center space-x-2 w-1/8">
                                        <DropdownMenuColumn
                                            setItemOneStatusFunc={() => sortTasksByFieldAsc(currentTasks, "priority")}
                                            setItemTwoStatusFunc={() => sortTasksByFieldDescending(currentTasks, "priority")}
                                            setItemThreeStatusFunc={hidePriorityColFunc}
                                            text="Priority"
                                        />
                                    </div>
                                </TableHead>
                                }
                                <TableHead/>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {displayTasks.length < 1 ? (
                                <TableRow>
                                    <TableCell colSpan={colSpanSize} className="h-24 text-center">No results.</TableCell>
                                </TableRow>
                            ) : (
                                displayTasks.map(task => (
                                    <TaskItem key={task["task_id"]}
                                              taskId={task["task_id"]}
                                              taskName={task["task_id"]}
                                              taskTag={task["label"]}
                                              taskTitle={task["title"]}
                                              taskStatus={task["status"]}
                                              taskPriority={task["priority"]}
                                              selectTask={() => getSelectedTask(task["task_id"])}
                                              showTitleCol={showTitleCol}
                                              showStatusCol={showStatusCol}
                                              showPriorityCol={showPriorityCol}
                                              isCheckboxSelected={selectedTasksPerPage[currentPage]?.includes(task['task_id'])}
                                              labels={labels}
                                    />
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                <Paginate
                    currentPage={currentPage}
                    recordsPerPage={recordsPerPage}
                    currentTasks={currentTasks}
                    selectedTasks={Object.values(selectedTasksPerPage).flat()}
                    updateNoofRows={updateNoOfRows}
                    startingPage={startingPage}
                    prevPage={prevPage}
                    nextPage={nextPage}
                />
            </div>
        </div>
    );
};

export default Tasks;