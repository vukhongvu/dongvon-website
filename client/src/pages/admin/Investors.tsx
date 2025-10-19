import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Check, X, Eye, MapPin, CheckSquare, XSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminInvestors() {
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [selectedInvestor, setSelectedInvestor] = useState<any>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [notes, setNotes] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  
  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showBulkApproveDialog, setShowBulkApproveDialog] = useState(false);
  const [showBulkRejectDialog, setShowBulkRejectDialog] = useState(false);
  const [bulkNotes, setBulkNotes] = useState("");
  const [bulkRejectReason, setBulkRejectReason] = useState("");

  const { data: investors, isLoading, refetch } = trpc.admin.getAllInvestors.useQuery({
    status: statusFilter,
    limit: 50,
  });

  const approveMutation = trpc.admin.approveInvestor.useMutation({
    onSuccess: () => {
      toast.success("Đã duyệt hồ sơ");
      setShowApproveDialog(false);
      setSelectedInvestor(null);
      setNotes("");
      refetch();
    },
    onError: (error) => {
      toast.error("Lỗi: " + error.message);
    },
  });

  const rejectMutation = trpc.admin.rejectInvestor.useMutation({
    onSuccess: () => {
      toast.success("Đã từ chối hồ sơ");
      setShowRejectDialog(false);
      setSelectedInvestor(null);
      setRejectReason("");
      setNotes("");
      refetch();
    },
    onError: (error) => {
      toast.error("Lỗi: " + error.message);
    },
  });

  const handleApprove = () => {
    if (!selectedInvestor) return;
    approveMutation.mutate({
      profileId: selectedInvestor.id,
      notes: notes || undefined,
    });
  };

  const handleReject = () => {
    if (!selectedInvestor || !rejectReason.trim()) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }
    rejectMutation.mutate({
      profileId: selectedInvestor.id,
      reason: rejectReason,
      notes: notes || undefined,
    });
  };

  // Bulk operations
  const handleSelectAll = (checked: boolean) => {
    if (checked && investors) {
      setSelectedIds(investors.filter(i => i.status === "pending").map(i => i.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(i => i !== id));
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    
    let successCount = 0;
    let errorCount = 0;

    for (const id of selectedIds) {
      try {
        await approveMutation.mutateAsync({
          profileId: id,
          notes: bulkNotes || undefined,
        });
        successCount++;
      } catch (error) {
        errorCount++;
      }
    }

    toast.success(`Đã duyệt ${successCount} hồ sơ${errorCount > 0 ? `, ${errorCount} lỗi` : ""}`);
    setShowBulkApproveDialog(false);
    setSelectedIds([]);
    setBulkNotes("");
    refetch();
  };

  const handleBulkReject = async () => {
    if (selectedIds.length === 0 || !bulkRejectReason.trim()) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }

    let successCount = 0;
    let errorCount = 0;

    for (const id of selectedIds) {
      try {
        await rejectMutation.mutateAsync({
          profileId: id,
          reason: bulkRejectReason,
          notes: bulkNotes || undefined,
        });
        successCount++;
      } catch (error) {
        errorCount++;
      }
    }

    toast.success(`Đã từ chối ${successCount} hồ sơ${errorCount > 0 ? `, ${errorCount} lỗi` : ""}`);
    setShowBulkRejectDialog(false);
    setSelectedIds([]);
    setBulkRejectReason("");
    setBulkNotes("");
    refetch();
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      draft: "bg-gray-100 text-gray-800",
    };
    const labels = {
      pending: "Chờ duyệt",
      approved: "Đã duyệt",
      rejected: "Đã từ chối",
      draft: "Nháp",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const pendingInvestors = investors?.filter(i => i.status === "pending") || [];
  const allPendingSelected = pendingInvestors.length > 0 && selectedIds.length === pendingInvestors.length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quản lý nhà đầu tư</h1>
            <p className="text-muted-foreground mt-2">
              Duyệt và quản lý hồ sơ nhà đầu tư
            </p>
          </div>
          <div className="flex gap-2">
            {selectedIds.length > 0 && (
              <>
                <Button
                  variant="outline"
                  className="text-green-600 hover:text-green-700"
                  onClick={() => setShowBulkApproveDialog(true)}
                >
                  <CheckSquare className="h-4 w-4 mr-2" />
                  Duyệt {selectedIds.length} hồ sơ
                </Button>
                <Button
                  variant="outline"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => setShowBulkRejectDialog(true)}
                >
                  <XSquare className="h-4 w-4 mr-2" />
                  Từ chối {selectedIds.length} hồ sơ
                </Button>
              </>
            )}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Lọc theo trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="pending">Chờ duyệt</SelectItem>
                <SelectItem value="approved">Đã duyệt</SelectItem>
                <SelectItem value="rejected">Đã từ chối</SelectItem>
                <SelectItem value="draft">Nháp</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              Danh sách nhà đầu tư
              {investors && ` (${investors.length})`}
              {selectedIds.length > 0 && ` - Đã chọn ${selectedIds.length}`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : !investors || investors.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Không có hồ sơ nào
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      {statusFilter === "pending" && (
                        <th className="pb-3 w-12">
                          <Checkbox
                            checked={allPendingSelected}
                            onCheckedChange={handleSelectAll}
                          />
                        </th>
                      )}
                      <th className="pb-3 font-medium">Họ tên</th>
                      <th className="pb-3 font-medium">Hạn mức cho vay</th>
                      <th className="pb-3 font-medium">Bán kính ưu tiên</th>
                      <th className="pb-3 font-medium">Địa chỉ</th>
                      <th className="pb-3 font-medium">Trạng thái</th>
                      <th className="pb-3 font-medium">Ngày tạo</th>
                      <th className="pb-3 font-medium">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {investors.map((investor) => (
                      <tr key={investor.id} className="border-b hover:bg-gray-50">
                        {statusFilter === "pending" && investor.status === "pending" && (
                          <td className="py-4">
                            <Checkbox
                              checked={selectedIds.includes(investor.id)}
                              onCheckedChange={(checked) => handleSelectOne(investor.id, checked as boolean)}
                            />
                          </td>
                        )}
                        {statusFilter !== "pending" && <td className="py-4 w-12"></td>}
                        <td className="py-4">{investor.fullName}</td>
                        <td className="py-4">
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(Number(investor.maxLoanAmount))}
                        </td>
                        <td className="py-4">{investor.preferredRadiusKm} km</td>
                        <td className="py-4 max-w-xs truncate">{investor.address}</td>
                        <td className="py-4">{getStatusBadge(investor.status)}</td>
                        <td className="py-4">
                          {new Date(investor.createdAt).toLocaleDateString("vi-VN")}
                        </td>
                        <td className="py-4">
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedInvestor(investor)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Xem
                            </Button>
                            {investor.status === "pending" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                  onClick={() => {
                                    setSelectedInvestor(investor);
                                    setShowApproveDialog(true);
                                  }}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => {
                                    setSelectedInvestor(investor);
                                    setShowRejectDialog(true);
                                  }}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detail Dialog */}
        {selectedInvestor && !showApproveDialog && !showRejectDialog && (
          <Dialog open={!!selectedInvestor} onOpenChange={() => setSelectedInvestor(null)}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Chi tiết hồ sơ nhà đầu tư</DialogTitle>
                <DialogDescription>
                  ID: {selectedInvestor.id} • {getStatusBadge(selectedInvestor.status)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Họ tên</label>
                    <p className="mt-1">{selectedInvestor.fullName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Số điện thoại</label>
                    <p className="mt-1">{selectedInvestor.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Địa chỉ</label>
                    <p className="mt-1">{selectedInvestor.address}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Hạn mức cho vay</label>
                    <p className="mt-1 text-lg font-semibold text-primary">
                      {new Intl.NumberFormat("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      }).format(Number(selectedInvestor.maxLoanAmount))}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Bán kính ưu tiên</label>
                    <p className="mt-1">{selectedInvestor.preferredRadiusKm} km</p>
                  </div>
                  {selectedInvestor.latitude && selectedInvestor.longitude && (
                    <div className="col-span-2">
                      <label className="text-sm font-medium text-muted-foreground">Vị trí</label>
                      <p className="mt-1 flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {Number(selectedInvestor.latitude).toFixed(6)}, {Number(selectedInvestor.longitude).toFixed(6)}
                      </p>
                    </div>
                  )}
                  {selectedInvestor.bio && (
                    <div className="col-span-2">
                      <label className="text-sm font-medium text-muted-foreground">Giới thiệu</label>
                      <p className="mt-1 whitespace-pre-wrap">{selectedInvestor.bio}</p>
                    </div>
                  )}
                </div>

                {selectedInvestor.rejectedReason && (
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <label className="text-sm font-medium text-red-800">Lý do từ chối</label>
                    <p className="mt-1 text-red-700">{selectedInvestor.rejectedReason}</p>
                  </div>
                )}

                {selectedInvestor.adminNotes && (
                  <div className="bg-blue-50 border border-blue-200 rounded p-3">
                    <label className="text-sm font-medium text-blue-800">Ghi chú admin</label>
                    <p className="mt-1 text-blue-700">{selectedInvestor.adminNotes}</p>
                  </div>
                )}
              </div>
              <DialogFooter>
                {selectedInvestor.status === "pending" && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowRejectDialog(true);
                      }}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Từ chối
                    </Button>
                    <Button
                      onClick={() => {
                        setShowApproveDialog(true);
                      }}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Duyệt hồ sơ
                    </Button>
                  </>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Single Approve Dialog */}
        <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Duyệt hồ sơ</DialogTitle>
              <DialogDescription>
                Xác nhận duyệt hồ sơ của {selectedInvestor?.fullName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Ghi chú (tùy chọn)</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nhập ghi chú nội bộ..."
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
                Hủy
              </Button>
              <Button onClick={handleApprove} disabled={approveMutation.isPending}>
                {approveMutation.isPending ? "Đang xử lý..." : "Xác nhận duyệt"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Single Reject Dialog */}
        <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Từ chối hồ sơ</DialogTitle>
              <DialogDescription>
                Nhập lý do từ chối hồ sơ của {selectedInvestor?.fullName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Lý do từ chối *</label>
                <Textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Nhập lý do từ chối (nhà đầu tư sẽ thấy)..."
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Ghi chú nội bộ (tùy chọn)</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nhập ghi chú nội bộ..."
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
                Hủy
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={rejectMutation.isPending || !rejectReason.trim()}
              >
                {rejectMutation.isPending ? "Đang xử lý..." : "Xác nhận từ chối"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Bulk Approve Dialog */}
        <Dialog open={showBulkApproveDialog} onOpenChange={setShowBulkApproveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Duyệt hàng loạt</DialogTitle>
              <DialogDescription>
                Xác nhận duyệt {selectedIds.length} hồ sơ đã chọn
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <p className="text-sm text-blue-800">
                  Bạn đang duyệt <strong>{selectedIds.length}</strong> hồ sơ cùng lúc. 
                  Thao tác này không thể hoàn tác.
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Ghi chú chung (tùy chọn)</label>
                <Textarea
                  value={bulkNotes}
                  onChange={(e) => setBulkNotes(e.target.value)}
                  placeholder="Nhập ghi chú áp dụng cho tất cả hồ sơ..."
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBulkApproveDialog(false)}>
                Hủy
              </Button>
              <Button onClick={handleBulkApprove} disabled={approveMutation.isPending}>
                {approveMutation.isPending ? "Đang xử lý..." : `Duyệt ${selectedIds.length} hồ sơ`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Bulk Reject Dialog */}
        <Dialog open={showBulkRejectDialog} onOpenChange={setShowBulkRejectDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Từ chối hàng loạt</DialogTitle>
              <DialogDescription>
                Nhập lý do từ chối {selectedIds.length} hồ sơ đã chọn
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <p className="text-sm text-red-800">
                  Bạn đang từ chối <strong>{selectedIds.length}</strong> hồ sơ cùng lúc. 
                  Thao tác này không thể hoàn tác.
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Lý do từ chối chung *</label>
                <Textarea
                  value={bulkRejectReason}
                  onChange={(e) => setBulkRejectReason(e.target.value)}
                  placeholder="Nhập lý do từ chối (nhà đầu tư sẽ thấy)..."
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Ghi chú nội bộ (tùy chọn)</label>
                <Textarea
                  value={bulkNotes}
                  onChange={(e) => setBulkNotes(e.target.value)}
                  placeholder="Nhập ghi chú nội bộ..."
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBulkRejectDialog(false)}>
                Hủy
              </Button>
              <Button
                variant="destructive"
                onClick={handleBulkReject}
                disabled={rejectMutation.isPending || !bulkRejectReason.trim()}
              >
                {rejectMutation.isPending ? "Đang xử lý..." : `Từ chối ${selectedIds.length} hồ sơ`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}

