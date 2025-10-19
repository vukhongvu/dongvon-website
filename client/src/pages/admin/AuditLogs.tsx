import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Activity, CheckCircle, XCircle, Eye, Edit, Trash } from "lucide-react";
import { useState } from "react";

export default function AdminAuditLogs() {
  const [actionFilter, setActionFilter] = useState<string>("all");
  
  const { data: logs, isLoading } = trpc.admin.getAuditLogs.useQuery({
    limit: 100,
  });

  // Client-side filter
  const filteredLogs = logs?.filter(log => 
    actionFilter === "all" || log.action === actionFilter
  );

  const getActionIcon = (action: string) => {
    if (action.includes("approve")) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (action.includes("reject")) return <XCircle className="h-4 w-4 text-red-600" />;
    if (action.includes("view")) return <Eye className="h-4 w-4 text-blue-600" />;
    if (action.includes("update")) return <Edit className="h-4 w-4 text-orange-600" />;
    if (action.includes("delete")) return <Trash className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  const getActionBadge = (action: string) => {
    const styles: Record<string, string> = {
      approve_borrower: "bg-green-100 text-green-800",
      reject_borrower: "bg-red-100 text-red-800",
      approve_investor: "bg-green-100 text-green-800",
      reject_investor: "bg-red-100 text-red-800",
      update_user_role: "bg-purple-100 text-purple-800",
      view_contact: "bg-blue-100 text-blue-800",
    };
    
    const labels: Record<string, string> = {
      approve_borrower: "Duyệt người vay",
      reject_borrower: "Từ chối người vay",
      approve_investor: "Duyệt nhà đầu tư",
      reject_investor: "Từ chối nhà đầu tư",
      update_user_role: "Cập nhật quyền",
      view_contact: "Xem liên hệ",
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${styles[action] || "bg-gray-100 text-gray-800"}`}>
        {getActionIcon(action)}
        {labels[action] || action}
      </span>
    );
  };

  const formatDetails = (details: string | null) => {
    if (!details) return "-";
    try {
      const parsed = JSON.parse(details);
      return Object.entries(parsed)
        .map(([key, value]) => `${key}: ${value}`)
        .join(", ");
    } catch {
      return details;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Audit Logs</h1>
            <p className="text-muted-foreground mt-2">
              Lịch sử hoạt động của admin
            </p>
          </div>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Lọc theo hành động" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả hành động</SelectItem>
              <SelectItem value="approve_borrower">Duyệt người vay</SelectItem>
              <SelectItem value="reject_borrower">Từ chối người vay</SelectItem>
              <SelectItem value="approve_investor">Duyệt nhà đầu tư</SelectItem>
              <SelectItem value="reject_investor">Từ chối nhà đầu tư</SelectItem>
              <SelectItem value="update_user_role">Cập nhật quyền</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        {filteredLogs && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tổng hoạt động
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredLogs.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Đã duyệt
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {filteredLogs.filter(l => l.action.includes("approve")).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Đã từ chối
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {filteredLogs.filter(l => l.action.includes("reject")).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Hôm nay
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {filteredLogs.filter(l => {
                    const today = new Date();
                    const logDate = new Date(l.createdAt);
                    return logDate.toDateString() === today.toDateString();
                  }).length}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lịch sử hoạt động</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : !filteredLogs || filteredLogs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Chưa có hoạt động nào
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="pb-3 font-medium">Thời gian</th>
                      <th className="pb-3 font-medium">Admin</th>
                      <th className="pb-3 font-medium">Hành động</th>
                      <th className="pb-3 font-medium">Đối tượng</th>
                      <th className="pb-3 font-medium">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="border-b hover:bg-gray-50">
                        <td className="py-4">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {new Date(log.createdAt).toLocaleDateString("vi-VN")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(log.createdAt).toLocaleTimeString("vi-VN")}
                            </span>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="flex flex-col">
                            <span className="font-medium">Admin</span>
                            <span className="text-xs text-muted-foreground font-mono">
                              {log.userId.substring(0, 8)}...
                            </span>
                          </div>
                        </td>
                        <td className="py-4">
                          {getActionBadge(log.action)}
                        </td>
                        <td className="py-4">
                          <div className="flex flex-col">
                            <span className="text-sm">Target</span>
                            {log.targetId && (
                              <span className="text-xs text-muted-foreground">
                                ID: {log.targetId}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 max-w-md">
                          <span className="text-sm text-muted-foreground truncate block">
                            {formatDetails(log.metadata)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

