import React, {useState} from "react";
import addTask from "./addTask";
import {allPriorities, allStatuses, labels} from "../../constants/constants";
import {useNavigate} from "react-router-dom";
import {TableCell, TableRow} from "../ui/table";

const AddTaskUser = () => {

    const [title, setTitle] = useState('');
    const [label, setLabel] = useState('');
    const [status, setStatus] = useState('');
    const [priority, setPriority] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !label || !status || !priority) {
            setError('Please fill in all fields');
            return;
        }

        setIsSubmitting(true);
        setError('');

        const taskData = {
            title,
            label,
            status,
            priority,
        };

        await addTask(taskData);
        navigate('/tasks');


    };

    return (
        <div>
            <h1 className="text-2xl font-bold text-center">Create new task</h1>
            <div className="w-full  bg-white p-8 rounded-lg shadow-lg">

            <TableRow className="flex justify-center items-start min-h-screen">

                    <TableCell>
                        {/*<label htmlFor="title"*/}
                        {/*       className="block text-sm font-medium text-gray-700">Title</label>*/}
                        <input type="text" name="title" id="title" required
                               placeholder="Enter task title"
                               value={title}
                               onChange={(e) => setTitle(e.target.value)}
                               className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                    </TableCell>
                    <TableCell>
                        {/*<label htmlFor="label"*/}
                        {/*       className="block text-sm font-medium text-gray-700">Label</label>*/}
                        <select
                               value={label}
                               onChange={(e) => setLabel(e.target.value)}
                               className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300
                               rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                            <option value="" disabled selected>Select Label</option>
                            {labels.map(label =>
                                (<option key={label.value} value={label.value}>{label.label}</option>)
                            )}
                        </select>
                    </TableCell>
                    <TableCell>
                        {/*<label htmlFor="status"*/}
                        {/*       className="block text-sm font-medium text-gray-700">Status</label>*/}
                        <select
                            className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg shadow-sm focus:outline-none"
                            onChange={(e) => setStatus(e.target.value)}>
                            <option value="" disabled selected>Select Status</option>

                            {allStatuses.map(status =>
                                (<option key={status.value} value={status.value}>{status.label}</option>)
                            )}

                        </select>
                    </TableCell>
                    <TableCell>
                    {/*<label htmlFor="priority"*/}
                    {/*           className="block text-sm font-medium text-gray-700">Priority</label>*/}
                        <select selected={priority} onChange={(e) => setPriority(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg shadow-sm focus:outline-none"
                        >
                            <option value="" disabled selected>Select Priority</option>

                            {allPriorities.map(priority =>
                                (<option key={priority.value} value={priority.value}>{priority.label}</option>)
                            )}
                        </select>

                    </TableCell>
                <TableCell>
                    <button
                        disabled={isSubmitting}
                        className="text-white bg-primary hover:bg-gray-700 focus:ring-4 font-medium rounded-lg text-sm px-5 py-2.5"
                        onClick={handleSubmit}>
                        {isSubmitting ? 'Adding...' : 'Add Task'}
                    </button>
                </TableCell>


                </TableRow>
            </div>
        </div>




    )


}

export default AddTaskUser;