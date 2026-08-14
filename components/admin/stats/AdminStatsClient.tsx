"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useTranslations } from "next-intl";

import StatsSettingsForm from "./StatsSettingsForm";
import StatItemForm from "./StatItemForm";
import StatItemSortable from "./StatItemSortable";
import {
  createStatItemAction,
  updateStatItemAction,
  deleteStatItemAction,
  reorderStatItemsAction,
} from "@/lib/actions/stats.actions";

export default function AdminStatsClient({
  initialSettings,
  initialItems,
}: {
  initialSettings: any;
  initialItems: any[];
}) {
  const t = useTranslations("admin");
  const [items, setItems] = useState(initialItems);
  const [activeItem, setActiveItem] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      
      const newItems = arrayMove(items, oldIndex, newIndex).map(
        (item, index) => ({ ...item, order: index })
      );
      
      setItems(newItems);
      
      try {
        await reorderStatItemsAction(
          newItems.map((i) => ({ id: i.id, order: i.order }))
        );
        toast.success("Sıralama yeniləndi");
      } catch (err) {
        toast.error("Sıralama yenilənərkən xəta baş verdi");
        setItems(items);
      }
    }
  };

  const handleEdit = (item: any) => {
    setActiveItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu elementi silmək istədiyinizə əminsiniz?")) return;
    try {
      await deleteStatItemAction(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Element silindi");
    } catch (err) {
      toast.error("Xəta baş verdi");
    }
  };

  const handleSave = async (data: any) => {
    try {
      if (activeItem) {
        const updated = await updateStatItemAction(activeItem.id, data);
        setItems((prev) =>
          prev.map((i) => (i.id === activeItem.id ? updated : i))
        );
        toast.success("Element yeniləndi");
      } else {
        const created = await createStatItemAction(data);
        setItems((prev) => [...prev, created]);
        toast.success("Element əlavə edildi");
      }
      setIsModalOpen(false);
      setActiveItem(null);
    } catch (err) {
      console.error(err);
      toast.error("Yadda saxlanılarkən xəta baş verdi");
    }
  };

  return (
    <div className="space-y-8">
      <StatsSettingsForm initialData={initialSettings} />

      <div className="rounded-lg border bg-white p-6 shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Statistikalar</h3>
            <p className="text-sm text-gray-500">
              Sürüşdürüb-buraxaraq (drag-drop) sıralamanı dəyişə bilərsiniz. {items.length < 2 || items.length > 6 ? "(İdeal say: 3-4)" : ""}
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => { setActiveItem(null); setIsModalOpen(true); }} 
            className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90"
          >
            + Yeni element
          </button>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">Heç bir element tapılmadı</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {items.map((item) => (
                  <StatItemSortable
                    key={item.id}
                    item={item}
                    onEdit={() => handleEdit(item)}
                    onDelete={() => handleDelete(item.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {isModalOpen && (
        <StatItemForm
          initialData={activeItem}
          onClose={() => {
            setIsModalOpen(false);
            setActiveItem(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
