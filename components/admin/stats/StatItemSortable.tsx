"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaGripVertical, FaPen, FaTrash } from "react-icons/fa";

export default function StatItemSortable({
  item,
  onEdit,
  onDelete,
}: {
  item: any;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  const prefix = item.prefixAz || "";
  const suffix = item.suffixAz || "";
  const value = item.value;
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between rounded-md border bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 ${
        isDragging ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        <button
          className="cursor-grab p-1 text-gray-400 hover:text-gray-600 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <FaGripVertical />
        </button>
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white">
             {prefix}{value}{suffix}
          </h4>
          <p className="text-sm text-gray-500">
            {item.labelAz} {item.isActive ? "(Aktiv)" : "(Deaktiv)"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onEdit}
          className="rounded p-2 text-gray-500 hover:bg-gray-100 hover:text-primary dark:hover:bg-gray-700"
        >
          <FaPen className="h-4 w-4" />
        </button>
        <button
          onClick={onDelete}
          className="rounded p-2 text-gray-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
        >
          <FaTrash className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
