import {
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { Select, type SelectOption } from "../components/ui/Select";
import {
  useBranches,
  useCreateBranch,
  useDeleteBranch,
  useUpdateBranch,
} from "../hooks/api/useBranches";
import { useUserStore } from "../stores/user.store";
import type { IBranch } from "../types/branch.type";
import { getApiErrorMessage } from "../utils/format";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10";

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "", label: "Barcha holatlar" },
  { value: "true", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "false", label: "Nofaol", dotClass: "bg-slate-400" },
];

const MANAGER_ROLES = new Set(["SUPER_ADMIN", "BRANCH_MANAGER", "ADMIN"]);

interface BranchFormState {
  name: string;
  address: string;
  phone: string;
  latitude: string;
  longitude: string;
  isActive: boolean;
}

const EMPTY_FORM: BranchFormState = {
  name: "",
  address: "",
  phone: "",
  latitude: "",
  longitude: "",
  isActive: true,
};

const Branches = () => {
  const user = useUserStore((s) => s.user);
  const canManage = !user || MANAGER_ROLES.has(user.role);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<IBranch | null>(null);
  const [form, setForm] = useState<BranchFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<IBranch | null>(null);

  const { data, isLoading, isError, error } = useBranches({
    search: search.trim() || undefined,
    isActive: statusFilter || undefined,
  });
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranch = useDeleteBranch();

  const branches = data?.items ?? [];
  const activeCount = branches.filter((b) => b.isActive).length;
  const totalGroups = branches.reduce((acc, b) => acc + b.groupsCount, 0);

  const openCreateModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (branch: IBranch) => {
    setEditing(branch);
    setForm({
      name: branch.name,
      address: branch.address,
      phone: branch.phone ?? "",
      latitude: branch.latitude ?? "",
      longitude: branch.longitude ?? "",
      isActive: branch.isActive,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 2) {
      setFormError("Filial nomi kamida 2 ta belgidan iborat bo'lishi kerak");
      return;
    }
    if (form.address.trim().length < 3) {
      setFormError("Filial manzili kamida 3 ta belgidan iborat bo'lishi kerak");
      return;
    }

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      phone: form.phone.trim() || null,
      latitude: form.latitude.trim() || null,
      longitude: form.longitude.trim() || null,
      isActive: form.isActive,
    };

    try {
      if (editing) {
        await updateBranch.mutateAsync({ id: editing.id, payload });
        toast.success("Filial muvaffaqiyatli yangilandi");
      } else {
        await createBranch.mutateAsync(payload);
        toast.success("Yangi filial yaratildi");
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Saqlashda xatolik yuz berdi"));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBranch.mutateAsync(deleteTarget.id);
      toast.success("Filial o'chirildi");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "O'chirishda xatolik yuz berdi"));
    }
  };

  const isSaving = createBranch.isPending || updateBranch.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Filiallar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Markaz filiallari va manzillar boshqaruvi.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            Filial qo&apos;shish
          </button>
        )}
      </div>

      {/* Statistika kartalar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Jami filiallar</p>
            <p className="text-xl font-bold text-slate-900">{branches.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Faol filiallar</p>
            <p className="text-xl font-bold text-slate-900">{activeCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Biriktirilgan guruhlar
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
            placeholder="Filial nomi, manzil yoki telefon bo'yicha qidirish..."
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
            Filiallar yuklanmoqda...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-rose-600">
            {getApiErrorMessage(error, "Filiallarni yuklab bo'lmadi")}
          </div>
        ) : branches.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center px-4">
            <Building2 className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">
              Filiallar topilmadi
            </p>
            <p className="text-xs text-slate-500">
              Yangi filial qo&apos;shish uchun yuqoridagi tugmani bosing.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Filial</th>
                  <th className="px-5 py-3.5">Manzil</th>
                  <th className="px-5 py-3.5">Telefon</th>
                  <th className="px-5 py-3.5">Guruhlar</th>
                  <th className="px-5 py-3.5">Holat</th>
                  {canManage && (
                    <th className="px-5 py-3.5 text-right">Amallar</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {branches.map((branch) => (
                  <tr key={branch.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {branch.name}
                      </p>
                      {(branch.latitude || branch.longitude) && (
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {branch.latitude}, {branch.longitude}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <div className="flex items-start gap-1.5 max-w-xs">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{branch.address}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                      {branch.phone ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {branch.phone}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        {branch.groupsCount} ta
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {branch.isActive ? (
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
                            onClick={() => openEditModal(branch)}
                            title="Tahrirlash"
                            className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(branch)}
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
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">
                {editing ? "Filialni tahrirlash" : "Yangi filial qo'shish"}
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Filial nomi *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Chilonzor filiali"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Manzil *
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Toshkent sh., Chilonzor 9-kvartal"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Telefon raqami
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+998712000101"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={form.latitude}
                    onChange={(e) =>
                      setForm({ ...form, latitude: e.target.value })
                    }
                    placeholder="41.285600"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={form.longitude}
                    onChange={(e) =>
                      setForm({ ...form, longitude: e.target.value })
                    }
                    placeholder="69.204400"
                    className={inputClass}
                  />
                </div>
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
                <span className="text-sm text-slate-700">Filial faol</span>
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
              Filialni o&apos;chirish
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              <strong className="text-slate-800">{deleteTarget.name}</strong>{" "}
              filialini o&apos;chirishni tasdiqlaysizmi?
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
                disabled={deleteBranch.isPending}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-65"
              >
                {deleteBranch.isPending && (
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

export default Branches;
