import {
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { Select, type SelectOption } from "../components/ui/Select";
import {
  useCourses,
  useCreateCourse,
  useDeleteCourse,
  useUpdateCourse,
} from "../hooks/api/useCourses";
import { useUserStore } from "../stores/user.store";
import type { ICourse } from "../types/course.type";
import { formatCurrency, getApiErrorMessage } from "../utils/format";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10";

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "", label: "Barcha holatlar" },
  { value: "true", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "false", label: "Nofaol", dotClass: "bg-slate-400" },
];

const MANAGER_ROLES = new Set(["SUPER_ADMIN", "BRANCH_MANAGER", "ADMIN"]);

interface CourseFormState {
  name: string;
  code: string;
  description: string;
  durationMonths: string;
  lessonsPerMonth: string;
  lessonDurationMinutes: string;
  price: string;
  isActive: boolean;
}

const EMPTY_FORM: CourseFormState = {
  name: "",
  code: "",
  description: "",
  durationMonths: "6",
  lessonsPerMonth: "12",
  lessonDurationMinutes: "90",
  price: "",
  isActive: true,
};

const Courses = () => {
  const user = useUserStore((s) => s.user);
  const canManage = !user || MANAGER_ROLES.has(user.role);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ICourse | null>(null);
  const [form, setForm] = useState<CourseFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<ICourse | null>(null);

  const { data, isLoading, isError, error } = useCourses({
    search: search.trim() || undefined,
    isActive: statusFilter || undefined,
  });
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const courses = data?.items ?? [];
  const activeCount = courses.filter((c) => c.isActive).length;
  const totalGroups = courses.reduce((acc, c) => acc + c.groupsCount, 0);

  const openCreateModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (course: ICourse) => {
    setEditing(course);
    setForm({
      name: course.name,
      code: course.code ?? "",
      description: course.description ?? "",
      durationMonths: String(course.durationMonths),
      lessonsPerMonth: String(course.lessonsPerMonth),
      lessonDurationMinutes: String(course.lessonDurationMinutes),
      price: String(Number(course.price)),
      isActive: course.isActive,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 2) {
      setFormError("Kurs nomi kamida 2 ta belgidan iborat bo'lishi kerak");
      return;
    }

    const durationMonths = Number(form.durationMonths);
    const lessonsPerMonth = Number(form.lessonsPerMonth);
    const lessonDurationMinutes = Number(form.lessonDurationMinutes);
    const price = Number(form.price);

    if (!Number.isInteger(durationMonths) || durationMonths <= 0) {
      setFormError("Kurs davomiyligi musbat butun son bo'lishi kerak");
      return;
    }
    if (!Number.isInteger(lessonsPerMonth) || lessonsPerMonth <= 0) {
      setFormError("Oyiga darslar soni musbat butun son bo'lishi kerak");
      return;
    }
    if (!Number.isInteger(lessonDurationMinutes) || lessonDurationMinutes <= 0) {
      setFormError("Dars davomiyligi (daqiqa) musbat butun son bo'lishi kerak");
      return;
    }
    if (!Number.isFinite(price) || price < 0 || form.price.trim() === "") {
      setFormError("Kurs narxi to'g'ri manfiy bo'lmagan son bo'lishi kerak");
      return;
    }

    const payload = {
      name: form.name.trim(),
      code: form.code.trim() || null,
      description: form.description.trim() || null,
      durationMonths,
      lessonsPerMonth,
      lessonDurationMinutes,
      price,
      isActive: form.isActive,
    };

    try {
      if (editing) {
        await updateCourse.mutateAsync({ id: editing.id, payload });
        toast.success("Kurs muvaffaqiyatli yangilandi");
      } else {
        await createCourse.mutateAsync(payload);
        toast.success("Yangi kurs yaratildi");
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Saqlashda xatolik yuz berdi"));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCourse.mutateAsync(deleteTarget.id);
      toast.success("Kurs o'chirildi");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "O'chirishda xatolik yuz berdi"));
    }
  };

  const isSaving = createCourse.isPending || updateCourse.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Kurslar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Yo&apos;nalishlar, o&apos;quv rejalari va narxlar.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            Kurs qo&apos;shish
          </button>
        )}
      </div>

      {/* Statistika */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Jami kurslar</p>
            <p className="text-xl font-bold text-slate-900">{courses.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Faol kurslar</p>
            <p className="text-xl font-bold text-slate-900">{activeCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Ochilgan guruhlar
            </p>
            <p className="text-xl font-bold text-slate-900">{totalGroups}</p>
          </div>
        </div>
      </div>

      {/* Qidiruv va filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kurs nomi, kodi yoki tavsifi bo'yicha qidirish..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <Select
          size="sm"
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_FILTER_OPTIONS}
          className="sm:w-48"
        />
      </div>

      {/* Jadval */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            Kurslar yuklanmoqda...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-rose-600">
            {getApiErrorMessage(error, "Kurslarni yuklab bo'lmadi")}
          </div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center px-4">
            <BookOpen className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">
              Kurslar topilmadi
            </p>
            <p className="text-xs text-slate-500">
              Yangi kurs yaratish uchun yuqoridagi tugmani bosing.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Kurs / Kod</th>
                  <th className="px-5 py-3.5">Davomiyligi</th>
                  <th className="px-5 py-3.5">Dars rejasi</th>
                  <th className="px-5 py-3.5">Oylik narx</th>
                  <th className="px-5 py-3.5">Guruhlar</th>
                  <th className="px-5 py-3.5">Holat</th>
                  {canManage && (
                    <th className="px-5 py-3.5 text-right">Amallar</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900">
                          {course.name}
                        </p>
                        {course.code && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                            {course.code}
                          </span>
                        )}
                      </div>
                      {course.description && (
                        <p className="mt-0.5 text-xs text-slate-500 line-clamp-1 max-w-sm">
                          {course.description}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-700">
                      {course.durationMonths} oy
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <div className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          Oyiga {course.lessonsPerMonth} dars &bull;{" "}
                          {course.lessonDurationMinutes} daq
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {formatCurrency(course.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        {course.groupsCount} ta
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {course.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Faol
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          <XCircle className="h-3.5 w-3.5" />
                          Nofaol
                        </span>
                      )}
                    </td>
                    {canManage && (
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(course)}
                            title="Tahrirlash"
                            className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(course)}
                            title="O'chirish"
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">
                {editing ? "Kursni tahrirlash" : "Yangi kurs qo'shish"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kurs nomi *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Fullstack Node.js & React"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kod
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="FN"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Davomiyligi (oy) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.durationMonths}
                    onChange={(e) =>
                      setForm({ ...form, durationMonths: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Oylik narxi (so&apos;m) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1000"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="1200000"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Oyiga darslar soni *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.lessonsPerMonth}
                    onChange={(e) =>
                      setForm({ ...form, lessonsPerMonth: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dars davomiyligi (daqiqa) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.lessonDurationMinutes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        lessonDurationMinutes: e.target.value,
                      })
                    }
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tavsif
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Kurs dasturi va o'quv natijalari haqida qisqacha..."
                  className={inputClass}
                />
              </div>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 accent-indigo-600"
                />
                <span className="text-sm text-slate-700">Kurs faol</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-65"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? "Yangilash" : "Saqlash"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Kursni o&apos;chirish
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              <strong className="text-slate-800">{deleteTarget.name}</strong>{" "}
              kursini o&apos;chirishni tasdiqlaysizmi?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                disabled={deleteCourse.isPending}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-65"
              >
                {deleteCourse.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                O&apos;chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
