import { FormEvent, useEffect, useState } from 'react';
import { Check, Pencil, Save, X } from 'lucide-react';
import { StudentProfile } from '../types/study';

interface ProfileSectionProps {
  profile: StudentProfile;
  onSave: (profile: Omit<StudentProfile, 'updatedAt'>) => void;
}

export function ProfileSection({ profile, onSave }: ProfileSectionProps) {
  const isInitiallyEmpty =
    !profile.fullName.trim() &&
    !profile.className.trim() &&
    !profile.studentId.trim() &&
    !profile.schoolOrGoal.trim();

  const [isEditing, setIsEditing] = useState<boolean>(isInitiallyEmpty);
  const [fullName, setFullName] = useState(profile.fullName);
  const [className, setClassName] = useState(profile.className);
  const [studentId, setStudentId] = useState(profile.studentId);
  const [schoolOrGoal, setSchoolOrGoal] = useState(profile.schoolOrGoal);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setFullName(profile.fullName);
    setClassName(profile.className);
    setStudentId(profile.studentId);
    setSchoolOrGoal(profile.schoolOrGoal);
  }, [profile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      fullName: fullName.trim(),
      className: className.trim(),
      studentId: studentId.trim(),
      schoolOrGoal: schoolOrGoal.trim(),
    });
    setIsEditing(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleCancel = () => {
    setFullName(profile.fullName);
    setClassName(profile.className);
    setStudentId(profile.studentId);
    setSchoolOrGoal(profile.schoolOrGoal);
    setIsEditing(false);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Hồ sơ cá nhân sinh viên
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Thông tin cá nhân được lưu tự động trên trình duyệt và dùng khi xuất tệp sao lưu JSON.
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Chỉnh sửa hồ sơ</span>
            </button>
          )}
        </div>

        {savedBanner && (
          <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-100 flex items-center gap-2 text-xs font-medium text-emerald-800">
            <Check className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Đã lưu thông tin hồ sơ sinh viên thành công.</span>
          </div>
        )}

        {isEditing ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="profile-fullname"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Họ và tên <span className="text-rose-600">*</span>
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-student-id"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Mã số sinh viên (MSSV) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="profile-student-id"
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Ví dụ: 22110045"
                  className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-class"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Lớp / Ngành học
                </label>
                <input
                  id="profile-class"
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Ví dụ: KTPM2024 - Lớp A"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-school-goal"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Trường / Mục tiêu cá nhân
                </label>
                <input
                  id="profile-school-goal"
                  type="text"
                  value={schoolOrGoal}
                  onChange={(e) => setSchoolOrGoal(e.target.value)}
                  placeholder="Ví dụ: ĐH Bách Khoa · Mục tiêu GPA 3.6/4.0"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              {!isInitiallyEmpty && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hủy</span>
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Lưu hồ sơ</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="divide-y divide-slate-100">
            <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="text-xs font-medium text-slate-500">Họ và tên</div>
              <div className="sm:col-span-2 text-sm font-semibold text-slate-900">
                {profile.fullName || 'Chưa cập nhật'}
              </div>
            </div>
            <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="text-xs font-medium text-slate-500">
                Mã số sinh viên
              </div>
              <div className="sm:col-span-2 text-sm font-mono tabular-nums font-medium text-slate-900">
                {profile.studentId || 'Chưa cập nhật'}
              </div>
            </div>
            <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="text-xs font-medium text-slate-500">
                Lớp / Ngành học
              </div>
              <div className="sm:col-span-2 text-sm text-slate-900">
                {profile.className || 'Chưa cập nhật'}
              </div>
            </div>
            <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="text-xs font-medium text-slate-500">
                Trường / Mục tiêu cá nhân
              </div>
              <div className="sm:col-span-2 text-sm text-slate-900">
                {profile.schoolOrGoal || 'Chưa cập nhật'}
              </div>
            </div>
            {profile.updatedAt && (
              <div className="px-6 py-3 bg-slate-50/50 text-xs text-slate-400">
                Cập nhật lần cuối:{' '}
                <span className="font-mono tabular-nums">
                  {new Date(profile.updatedAt).toLocaleString('vi-VN')}
                </span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
