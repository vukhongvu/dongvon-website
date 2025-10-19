import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Shield, User } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsers() {
  const { data: users, isLoading, refetch } = trpc.admin.getAllUsers.useQuery({ limit: 100 });

  const updateRoleMutation = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật quyền");
      refetch();
    },
    onError: (error) => {
      toast.error("Lỗi: " + error.message);
    },
  });

  const handleRoleChange = (userId: string, newRole: string) => {
    updateRoleMutation.mutate({ userId, role: newRole as "user" | "admin" | "borrower" | "investor" });
  };

  const getRoleBadge = (role: string) => {
    if (role === "admin") {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 flex items-center gap-1 w-fit">
          <Shield className="h-3 w-3" />
          Admin
        </span>
      );
    }
    return (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 flex items-center gap-1 w-fit">
        <User className="h-3 w-3" />
        User
      </span>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Quản lý người dùng</h1>
          <p className="text-muted-foreground mt-2">
            Xem và quản lý quyền người dùng
          </p>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              Danh sách người dùng
              {users && ` (${users.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : !users || users.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Không có người dùng nào
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="pb-3 font-medium">ID</th>
                      <th className="pb-3 font-medium">Tên</th>
                      <th className="pb-3 font-medium">Email</th>
                      <th className="pb-3 font-medium">Phương thức đăng nhập</th>
                      <th className="pb-3 font-medium">Quyền</th>
                      <th className="pb-3 font-medium">Ngày tạo</th>
                      <th className="pb-3 font-medium">Đăng nhập cuối</th>
                      <th className="pb-3 font-medium">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b hover:bg-gray-50">
                        <td className="py-4 font-mono text-xs max-w-[100px] truncate" title={user.id}>
                          {user.id}
                        </td>
                        <td className="py-4">{user.name || "-"}</td>
                        <td className="py-4">{user.email || "-"}</td>
                        <td className="py-4">{user.loginMethod || "-"}</td>
                        <td className="py-4">{getRoleBadge(user.role)}</td>
                        <td className="py-4">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString("vi-VN")
                            : "-"}
                        </td>
                        <td className="py-4">
                          {user.lastSignedIn
                            ? new Date(user.lastSignedIn).toLocaleDateString("vi-VN")
                            : "-"}
                        </td>
                        <td className="py-4">
                          <Select
                            value={user.role}
                            onValueChange={(newRole) => handleRoleChange(user.id, newRole)}
                            disabled={updateRoleMutation.isPending}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">User</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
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

