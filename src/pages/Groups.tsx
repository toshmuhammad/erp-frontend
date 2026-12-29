import {
  BookOpen,
  Building2,
  Calendar,
  Clock,
  GraduationCap,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { Select, type SelectOption } from "../components/ui/Select";
import { useBranches } from "../hooks/api/useBranches";
import { useCourses } from "../hooks/api/useCourses";
import {
  useCreateGroup,
  useDeleteGroup,
  useGroups,
  useGroupTeachers,
  useUpdateGroup,
} from "../hooks/api/useGroups";
import { useUserStore } from "../stores/user.store";
import type {
  GroupDaysPattern,
  GroupStatus,
  IGroup,
} from "../types/group.type";
import { getApiErrorMessage } from "../utils/format";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10";

const DAYS_OPTIONS: SelectOption[] = [
  { value: "ODD", label: "Toq kunlar", description: "Dush / Chor / Jum" },
  { value: "EVEN", label: "Juft kunlar", description: "Sesh / Pay / Shan" },
  { value: "DAILY", label: "Har kuni", description: "Dush — Shan" },
  { value: "WEEKEND", label: "Dam olish kunlari", description: "Shan / Yak" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "PLANNING", label: "Rejalashtirilmoqda", dotClass: "bg-sky-500" },
  { value: "ACTIVE", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "PAUSED", label: "To'xtatilgan", dotClass: "bg-amber-500" },
  { value: "COMPLETED", label: "Yakunlangan", dotClass: "bg-indigo-500" },
  { value: "CANCELLED", label: "Bekor qilingan", dotClass: "bg-rose-500" },
];

const DAYS_LABEL: Record<GroupDaysPattern, string> = {
  ODD: "Dush / Chor / Jum",
  EVEN: "Sesh / Pay / Shan",
  DAILY: "Har kuni",
  WEEKEND: "Shan / Yak",
};

const STATUS_META: Record<
  GroupStatus,
  { label: string; badgeClass: string }
> = {
  PLANNING: {
    label: "Rejada",
    badgeClass: "bg-sky-50 text-sky-700",
  },
  ACTIVE: {
    label: "Faol",
    badgeClass: "bg-emerald-50 text-emerald-700",
  },
  PAUSED: {
    label: "To'xtatilgan",
    badgeClass: "bg-amber-50 text-amber-700",
  },
  COMPLETED: {
    label: "Yakunlangan",
    badgeClass: "bg-indigo-50 text-indigo-700",
  },
  CANCELLED: {
    label: "Bekor qilingan",
    badgeClass: "bg-rose-50 text-rose-700",
  },
};

const MANAGER_ROLES = new Set(["SUPER_ADMIN", "BRANCH_MANAGER", "ADMIN"]);

interface GroupFormState {
  name: string;
  courseId: string;
  branchId: string;
  teacherId: string;
  room: string;
  daysPattern: GroupDaysPattern;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string;
  maxStudents: string;
  status: GroupStatus;
}

const getToday = () => new Date().toISOString().slice(0, 10);

const createEmptyForm = (defaultCourseId = "", defaultBranchId = ""): GroupFormState => ({
  name: "",
  courseId: defaultCourseId,
  branchId: defaultBranchId,
  teacherId: "",
  room: "",
  daysPattern: "ODD",
  startTime: "14:00",
  endTime: "16:00",
  startDate: getToday(),
  endDate: "",
  maxStudents: "20",
  status: "PLANNING",
});

const Groups = () => {
  const user = useUserStore((s) => s.user);
  const canManage = !user || MANAGER_ROLES.has(user.role);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<IGroup | null>(null);
  const [form, setForm] = useState<GroupFormState>(createEmptyForm());
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<IGroup | null>(null);

  const { data: branchesData } = useBranches();
  const { data: coursesData } = useCourses();
  const { data: teachersData } = useGroupTeachers();
  const { data, isLoading, isError, error } = useGroups({
    search: search.trim() || undefined,
    courseId: courseFilter || undefined,
    branchId: branchFilter || undefined,
    status: statusFilter || undefined,
  });

  const createGroup = useCreateGroup();
  const updateGroup = useUpdateGroup();
  const deleteGroup = useDeleteGroup();

  const branches = branchesData?.items ?? [];
  const courses = coursesData?.items ?? [];
  const teachers = teachersData ?? [];
  const groups = data?.items ?? [];

  const activeCount = groups.filter((g) => g.status === "ACTIVE").length;
  const planningCount = groups.filter((g) => g.status === "PLANNING").length;

  const branchOptions: SelectOption[] = branches.map((b) => ({
    value: String(b.id),
    label: b.name,
    description: b.address,
  }));
  const courseOptions: SelectOption[] = courses.map((c) => ({
    value: String(c.id),
    label: c.name,
    description: c.code ? `${c.code} • ${c.durationMonths} oy` : `${c.durationMonths} oy`,
  }));
  const teacherOptions: SelectOption[] = [
    { value: "", label: "Biriktirilmagan" },
    ...teachers.map((t) => ({
      value: String(t.id),
      label: t.fullName,
      description: t.position !== t.fullName ? t.position : t.role,
    })),
  ];

  const openCreateModal = () => {
    setEditing(null);
    setForm(
      createEmptyForm(
        courses[0] ? String(courses[0].id) : "",
        branches[0] ? String(branches[0].id) : "",
      ),
    );
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (group: IGroup) => {
    setEditing(group);
    setForm({
      name: group.name,
      courseId: String(group.courseId),
      branchId: String(group.branchId),
      teacherId: group.teacherId ? String(group.teacherId) : "",
      room: group.room ?? "",
      daysPattern: group.daysPattern,
      startTime: group.startTime,
      endTime: group.endTime,
      startDate: group.startDate,
      endDate: group.endDate ?? "",
      maxStudents: String(group.maxStudents),
      status: group.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 2) {
      setFormError("Guruh nomi kamida 2 ta belgidan iborat bo'lishi kerak");
      return;
    }
    if (!form.courseId) {
      setFormError("Kursni tanlang");
      return;
    }
    if (!form.branchId) {
      setFormError("Filialni tanlang");
      return;
    }
    if (form.endTime <= form.startTime) {
      setFormError("Tugash vaqti boshlanish vaqtidan keyin bo'lishi kerak");
      return;
    }
    if (form.endDate && form.endDate < form.startDate) {
      setFormError("Tugash sanasi boshlanish sanasidan oldin bo'lmasligi kerak");
      return;
    }

    const maxStudents = Number(form.maxStudents);
    if (!Number.isInteger(maxStudents) || maxStudents <= 0) {
      setFormError("Maksimal o'quvchilar soni musbat butun son bo'lishi kerak");
      return;
    }

    const payload = {
      name: form.name.trim(),
      courseId: Number(form.courseId),
      branchId: Number(form.branchId),
      teacherId: form.teacherId ? Number(form.teacherId) : null,
      room: form.room.trim() || null,
      daysPattern: form.daysPattern,
      startTime: form.startTime,
      endTime: form.endTime,
      startDate: form.startDate,
      endDate: form.endDate || null,
      maxStudents,
      status: form.status,
    };

    try {
      if (editing) {
        await updateGroup.mutateAsync({ id: editing.id, payload });
        toast.success("Guruh muvaffaqiyatli yangilandi");
      } else {
        await createGroup.mutateAsync(payload);
        toast.success("Yangi guruh yaratildi");
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Saqlashda xatolik yuz berdi"));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteGroup.mutateAsync(deleteTarget.id);
      toast.success("Guruh o'chirildi");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "O'chirishda xatolik yuz berdi"));
    }
  };

  const isSaving = createGroup.isPending || updateGroup.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Guruhlar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Faol va yangi ochilayotgan o&apos;quv guruhlari.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            Guruh ochish
          </button>
        )}
      </div>

      {/* Statistika */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Jami guruhlar</p>
            <p className="text-xl font-bold text-slate-900">{groups.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Faol guruhlar</p>
            <p className="text-xl font-bold text-slate-900">{activeCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Rejalashtirilayotgan
            </p>
            <p className="text-xl font-bold text-slate-900">{planningCount}</p>
          </div>
        </div>
      </div>

      {/* Qidiruv va filterlar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Guruh, kurs, filial, ustoz yoki xona bo'yicha qidirish..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
          <Select
            size="sm"
            icon={BookOpen}
            value={courseFilter}
            onChange={setCourseFilter}
            options={[{ value: "", label: "Barcha kurslar" }, ...courseOptions]}
            className="lg:w-44"
          />
          <Select
            size="sm"
            icon={Building2}
            value={branchFilter}
            onChange={setBranchFilter}
            options={[{ value: "", label: "Barcha filiallar" }, ...branchOptions]}
            className="lg:w-44"
          />
          <Select
            size="sm"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "", label: "Barcha holatlar" },
              ...STATUS_OPTIONS,
            ]}
            className="lg:w-44"
          />
        </div>
      </div>

      {/* Jadval */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            Guruhlar yuklanmoqda...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-rose-600">
            {getApiErrorMessage(error, "Guruhlarni yuklab bo'lmadi")}
          </div>
        ) : groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center px-4">
            <Layers className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">
              Guruhlar topilmadi
            </p>
            <p className="text-xs text-slate-500">
              {courses.length === 0 || branches.length === 0
                ? "Avval kamida bitta kurs va bitta filial yarating."
                : "Yangi guruh ochish uchun yuqoridagi tugmani bosing."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Guruh / Xona</th>
                  <th className="px-5 py-3.5">Kurs / Filial</th>
                  <th className="px-5 py-3.5">Ustoz</th>
                  <th className="px-5 py-3.5">Jadval</th>
                  <th className="px-5 py-3.5">Sig&apos;im</th>
                  <th className="px-5 py-3.5">Holat</th>
                  {canManage && (
                    <th className="px-5 py-3.5 text-right">Amallar</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((group) => {
                  const statusMeta = STATUS_META[group.status];
                  return (
                    <tr key={group.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {group.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {group.room ?? "Xona ko'rsatilmagan"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">
                          {group.course?.name ?? "—"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {group.branch?.name ?? "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        {group.teacher ? (
                          <div className="inline-flex items-center gap-1.5 text-slate-700">
                            <GraduationCap className="h-4 w-4 text-slate-400" />
                            <span>{group.teacher.fullName}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Biriktirilmagan
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        <p className="font-medium text-slate-800">
                          {DAYS_LABEL[group.daysPattern]}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-slate-500">
                          <Clock className="h-3 w-3 shrink-0" />
                          {group.startTime}–{group.endTime} &bull;{" "}
                          {group.startDate}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                        {group.maxStudents} ta
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      {canManage && (
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(group)}
                              title="Tahrirlash"
                              className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(group)}
                              title="O'chirish"
                              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">
                {editing ? "Guruhni tahrirlash" : "Yangi guruh ochish"}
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

              {(courses.length === 0 || branches.length === 0) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
                  Guruh yaratish uchun avval kamida bitta kurs va bitta filial
                  bo&apos;lishi kerak.
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Guruh nomi *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Fullstack FN-1"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Xona
                  </label>
                  <input
                    type="text"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    placeholder="Xona 204"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kurs *
                  </label>
                  <Select
                    value={form.courseId}
                    onChange={(value) => setForm({ ...form, courseId: value })}
                    options={courseOptions}
                    placeholder="Kursni tanlang"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Filial *
                  </label>
                  <Select
                    value={form.branchId}
                    onChange={(value) => setForm({ ...form, branchId: value })}
                    options={branchOptions}
                    placeholder="Filialni tanlang"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Ustoz
                  </label>
                  <Select
                    value={form.teacherId}
                    onChange={(value) => setForm({ ...form, teacherId: value })}
                    options={teacherOptions}
                    placeholder="Ustozni tanlang"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dars kunlari *
                  </label>
                  <Select
                    value={form.daysPattern}
                    onChange={(value) =>
                      setForm({
                        ...form,
                        daysPattern: value as GroupDaysPattern,
                      })
                    }
                    options={DAYS_OPTIONS}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Boshlanish vaqti *
                  </label>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tugash vaqti *
                  </label>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Boshlanish sanasi *
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tugash sanasi
                  </label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) =>
                      setForm({ ...form, endDate: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Maksimal o&apos;quvchilar *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.maxStudents}
                    onChange={(e) =>
                      setForm({ ...form, maxStudents: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Holat *
                  </label>
                  <Select
                    value={form.status}
                    onChange={(value) =>
                      setForm({ ...form, status: value as GroupStatus })
                    }
                    options={STATUS_OPTIONS}
                  />
                </div>
              </div>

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
                  disabled={
                    isSaving || courses.length === 0 || branches.length === 0
                  }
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
              Guruhni o&apos;chirish
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              <strong className="text-slate-800">{deleteTarget.name}</strong>{" "}
              guruhini o&apos;chirishni tasdiqlaysizmi?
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
                disabled={deleteGroup.isPending}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-65"
              >
                {deleteGroup.isPending && (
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

export default Groups;
