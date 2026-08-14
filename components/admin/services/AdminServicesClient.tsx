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


import ServiceSettingsForm from "./ServiceSettingsForm";
import ServiceItemForm from "./ServiceItemForm";
import ServiceItemSortable from "./ServiceItemSortable";

export default function AdminServicesClient({
  locale,
  initialSettings,
  initialItems,
}: {
  locale: string;
  initialSettings: any;
  initialItems: any[];
}) {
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
        await fetch("/api/admin/services/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: newItems.map((i) => ({ id: i.id, order: i.order })),
          }),
        });
        toast.success("Sıralama yeniləndi");
      } catch (err) {
        toast.error("Sıralama yenilənərkən xəta baş verdi");
        setItems(items); // revert
      }
    }
  };

  const handleEdit = (item: any) => {
    setActiveItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu xidməti silmək istədiyinizə əminsiniz?")) return;
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Xəta");
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Xidmət silindi");
    } catch (err) {
      toast.error("Xəta baş verdi");
    }
  };

  const handleSave = async (data: any) => {
    try {
      if (activeItem) {
        const res = await fetch(`/api/admin/services/${activeItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Xəta");
        const updated = await res.json();
        setItems((prev) =>
          prev.map((i) => (i.id === activeItem.id ? updated : i))
        );
        toast.success("Xidmət yeniləndi");
      } else {
        const res = await fetch("/api/admin/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, order: items.length }),
        });
        if (!res.ok) throw new Error("Xəta");
        const created = await res.json();
        setItems((prev) => [...prev, created]);
        toast.success("Xidmət əlavə edildi");
      }
      setIsModalOpen(false);
      setActiveItem(null);
    } catch (err) {
      toast.error("Yadda saxlanılarkən xəta baş verdi");
    }
  };

  return (
    <div className="space-y-8">
      <ServiceSettingsForm initialData={initialSettings} />

      <div className="rounded-lg border bg-white p-6 shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Kartlar</h3>
            <p className="text-sm text-gray-500">Xidmət kartlarını idarə edin</p>
          </div>
          <button 
            type="button" 
            onClick={() => { setActiveItem(null); setIsModalOpen(true); }} 
            className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90"
          >
            + Yeni xidmət
          </button>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">Heç bir xidmət tapılmadı</p>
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
                  <ServiceItemSortable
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
        <ServiceItemForm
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
