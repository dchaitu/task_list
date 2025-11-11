import './task.css'
import CheckboxComponent from "../CheckboxComponent/checkboxComponent";
import {TableCell, TableRow} from "../ui/table";
import {Badge} from "../ui/badge";
import {getPriorityValue, getStatusValue, getTagValue} from "../../constants/constantFunctions";
import TaskOptions from "../TaskOptions/taskOptions";
import {useState} from "react";
import {allPriorities, allStatuses, labels, REST_API} from "../../constants/constants";
import {Button} from "../ui/button";
import {Input} from "../ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../ui/select"




const TaskItem = props => {
    const {
        taskId,
        taskTag,
        taskName,
        taskTitle,
        taskStatus,
        taskPriority,
        selectTask,
        isCheckboxSelected,
        showTitleCol,
        showStatusCol,
        showPriorityCol,
    } = props;

    const [isEditing, setIsEditing] = useState(false);
    const [editedTask, setEditedTask] = useState({
        title: props.taskTitle,
        tag: props.taskTag,
        status: props.taskStatus,
        priority: props.taskPriority,
    });

    const handleEdit = () => {
        setIsEditing(true);
    };
    const accessToken = localStorage.getItem("access_token");


    const handleSave = async () => {
        try {
            const response = await fetch(`${REST_API}/edit/${taskId}/`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,  // Pass the token in the Authorization header
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editedTask),
            });
            if (response.ok) {
                props.onTaskUpdated && props.onTaskUpdated({
                    id: props.taskId,
                    ...editedTask
                });
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const handleChange = (field, value) => {
        setEditedTask(prev => ({
            ...prev,
            [field]: value
        }));
    };

    if (isEditing) {
        return (
            <TableRow>
                <TableCell colSpan={4}>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Title</label>
                                <Input
                                    value={editedTask.title}
                                    onChange={(e) => handleChange('title', e.target.value)}
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Label</label>
                                <Select
                                    value={editedTask.tag}
                                    onValueChange={(value) => handleChange('tag', value)}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select label" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {labels.map((label) => (
                                            <SelectItem key={label.value} value={label.value}>
                                                {label.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {showStatusCol && (
                                <div>
                                    <label className="block text-sm font-medium mb-1">Status</label>
                                    <Select
                                        value={editedTask.status}
                                        onValueChange={(value) => handleChange('status', value)}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {allStatuses.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>
                                                    {status.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {showPriorityCol && (
                                <div>
                                    <label className="block text-sm font-medium mb-1">Priority</label>
                                    <Select
                                        value={editedTask.priority}
                                        onValueChange={(value) => handleChange('priority', value)}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {allPriorities.map((priority) => (
                                                <SelectItem key={priority.value} value={priority.value}>
                                                    {priority.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                        <div className="mt-4 flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setIsEditing(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleSave}>
                                Save Changes
                            </Button>
                        </div>
                    </div>
                </TableCell>
            </TableRow>
        );
    }

    return (
        <TableRow key={taskId} >
            <TableCell className="p-2 min-w-[100px]" colSpan={1}>
                <CheckboxComponent
                    onCheckedChange={selectTask}
                    checked={isCheckboxSelected}
                    text={taskName}
                />
            </TableCell>
            {showTitleCol && (
                <TableCell className="p-2 font-bold max-w-[500px] truncate ">
                    <Badge className="rounded-md" variant="outline">{getTagValue(taskTag).label}</Badge>
                    <span className="ml-1 font-medium">{taskTitle}</span>
                </TableCell>
            )}
            {showStatusCol && <TableCell className="p-2 px-4 min-w-[120px]">{getStatusValue(taskStatus)?.icon} {getStatusValue(taskStatus)?.label}</TableCell>}
            {showPriorityCol && <TableCell className="p-2 px-4 min-w-[120px]">{getPriorityValue(taskPriority)?.icon} {getPriorityValue(taskPriority)?.label}</TableCell>}
            <TaskOptions taskTag={taskTag} taskId={taskId} onEdit={handleEdit}/>
        </TableRow>
    );
};


export default TaskItem


