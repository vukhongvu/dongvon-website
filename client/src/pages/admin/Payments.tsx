import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";

export default function AdminPayments() {
  const { data: payments, isLoading } = trpc.admin.getAllPayments.useQuery({ limit: 100 });

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      completed: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      refunded: "bg-gray-100 text-gray-800",
    };
    const labels = {
      pending: "Chờ xử lý",
      completed: "Hoàn thành",
      failed: "Thất bại",
      refunded: "Đã hoàn tiền",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Quản lý giao dịch</h1>
          <p className="text-muted-foreground mt-2">Xem lịch sử giao dịch thanh toán</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lịch sử giao dịch</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : !payments || payments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">Chưa có giao dịch nào</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="pb-3 font-medium">ID</th>
                      <th className="pb-3 font-medium">User</th>
                      <th className="pb-3 font-medium">Loại</th>
                      <th className="pb-3 font-medium">Số tiền</th>
                      <th className="pb-3 font-medium">Trạng thái</th>
                      <th className="pb-3 font-medium">Ngày</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} className="border-b hover:bg-gray-50">
                        <td className="py-4 font-mono text-xs">{p.id}</td>
                        <td className="py-4 font-mono text-xs">{p.userId.substring(0, 8)}...</td>
                        <td className="py-4">{p.type}</td>
                        <td className="py-4 font-semibold">
                          {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(p.amount))}
                        </td>
                        <td className="py-4">{getStatusBadge(p.status)}</td>
                        <td className="py-4">{new Date(p.createdAt).toLocaleDateString("vi-VN")}</td>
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

