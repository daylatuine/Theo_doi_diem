import { ChangeEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { StudyTrackerData } from '../types/study';

interface BackupSectionProps {
  data: StudyTrackerData;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => { ok: true } | { ok: false; error: string };
  onResetAllData: () => void;
}

export function BackupSection({
  data,
  onExportJson,
  onImportJson,
  onResetAllData,
}: BackupSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalGradeItems = data.courses.reduce(
    (sum, course) =>
      sum +
      course.categories.reduce((cSum, cat) => cSum + cat.grades.length, 0),
    0
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportJson(text);
      if (result.ok) {
        setImportStatus({
          type: 'success',
          message: `Đã khôi phục dữ liệu thành công từ tệp "${file.name}".`,
        });
      } else {
        setImportStatus({
          type: 'error',
          message: result.error,
        });
      }
    };
    reader.onerror = () => {
      setImportStatus({
        type: 'error',
        message: 'Không thể đọc tệp đã chọn. Vui lòng thử lại.',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Current Storage Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Sao lưu & Khôi phục dữ liệu (JSON)
          </h2>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            Mọi thay đổi được lưu tự động trong bộ nhớ trình duyệt (LocalStorage). Hãy xuất tệp JSON để sao lưu hoặc chuyển dữ liệu sang thiết bị khác.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
            <div className="text-xs text-slate-500">Hồ sơ</div>
            <div className="text-sm font-semibold text-slate-900 mt-1 truncate">
              {data.profile.fullName ? data.profile.fullName : 'Chưa thiết lập'}
            </div>
          </div>
          <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
            <div className="text-xs text-slate-500">Môn học</div>
            <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {data.courses.length} môn
            </div>
          </div>
          <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
            <div className="text-xs text-slate-500">Cột điểm đã nhập</div>
            <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {totalGradeItems} điểm
            </div>
          </div>
          <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
            <div className="text-xs text-slate-500">Nhiệm vụ tuần</div>
            <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {data.weeklyTasks.length} mục
            </div>
          </div>
        </div>
      </section>

      {/* Export / Import Actions */}
      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">
              Xuất dữ liệu (Export JSON)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tải xuống toàn bộ hồ sơ, danh sách môn học, bảng điểm thành phần và lộ trình 16 tuần dưới dạng tệp <span className="font-mono">.json</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Xuất dữ liệu (JSON)</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-900">
                Nhập dữ liệu (Import JSON)
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chọn tệp <span className="font-mono">.json</span> đã sao lưu trước đó để khôi phục toàn bộ sổ tay học tập trên thiết bị này.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-4 h-4" />
                <span>Nhập dữ liệu (JSON)</span>
              </button>
            </div>
          </div>

          {importStatus && (
            <div
              className={`p-3.5 rounded-lg border flex items-start gap-2.5 text-xs ${
                importStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              )}
              <span>{importStatus.message}</span>
            </div>
          )}
        </div>

        {/* Reset Data */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50/40">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">
              Đặt lại sổ tay về trạng thái trống
            </h3>
            <p className="text-xs text-slate-500">
              Xóa toàn bộ dữ liệu hiện tại trên trình duyệt để bắt đầu thiết lập lại từ đầu.
            </p>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                  setImportStatus({
                    type: 'success',
                    message: 'Đã xóa toàn bộ dữ liệu và đặt lại sổ tay trống.',
                  });
                }}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg whitespace-nowrap"
              >
                Xác nhận xóa hết
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xóa dữ liệu</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
