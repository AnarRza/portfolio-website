import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaGripVertical, FaPen, FaTrash } from "react-icons/fa";
import { serviceIcons, ServiceIconKey } from "@/lib/icons/service-icons";

export default function ServiceItemSortable({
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
  };

  const IconComp = serviceIcons[item.iconKey as ServiceIconKey] || serviceIcons.LuBox;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-4 rounded-lg border bg-white p-4 shadow-sm dark:bg-gray-800 ${
        isDragging
          ? "border-primary opacity-50 dark:border-primary"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        <FaGripVertical />
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
        <IconComp className="h-5 w-5" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="truncate font-medium text-gray-900 dark:text-white">
          {item.titleAz}
          {item.emphasis === "featured" && (
            <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
              Featured
            </span>
          )}
          {item.emphasis === "highlighted" && (
            <span className="ml-2 rounded-full bg-orange-500/10 px-2 py-0.5 text-xs text-orange-500">
              Highlighted
            </span>
          )}
        </h4>
        <p className="truncate text-sm text-gray-500 dark:text-gray-400">
          {item.descriptionAz}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-primary dark:hover:bg-gray-700"
          title="Redaktə et"
        >
          <FaPen />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-gray-700"
          title="Sil"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );
}
