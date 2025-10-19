import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { MessageCircle, Send } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";

export default function Messages() {
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [messageContent, setMessageContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations, refetch: refetchConversations } = trpc.message.getConversations.useQuery(
    undefined,
    {
      refetchInterval: 5000, // Poll every 5 seconds
    }
  );

  const { data: messages, refetch: refetchMessages } = trpc.message.getMessages.useQuery(
    { conversationId: selectedConversationId! },
    {
      enabled: !!selectedConversationId,
      refetchInterval: 3000, // Poll every 3 seconds
    }
  );

  const sendMutation = trpc.message.sendMessage.useMutation({
    onSuccess: () => {
      setMessageContent("");
      refetchMessages();
      refetchConversations();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const markAsReadMutation = trpc.message.markAsRead.useMutation({
    onSuccess: () => {
      refetchConversations();
    },
  });

  const selectedConversation = conversations?.find((c) => c.id === selectedConversationId);

  // Mark as read when opening conversation
  useEffect(() => {
    if (selectedConversationId && selectedConversation?.unreadCount && selectedConversation.unreadCount > 0) {
      markAsReadMutation.mutate({ conversationId: selectedConversationId });
    }
  }, [selectedConversationId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = () => {
    if (!messageContent.trim() || !selectedConversation) return;

    sendMutation.mutate({
      receiverId: selectedConversation.otherUser.id,
      content: messageContent,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <a href="/" className="flex items-center gap-2">
                <img src="/logo.jpg" alt="Dòng Vốn" className="h-8 w-8 rounded-full" />
                <span className="text-xl font-bold text-primary">Dòng Vốn</span>
              </a>
              <span className="text-muted-foreground">/</span>
              <h1 className="text-xl font-semibold">Tin nhắn</h1>
            </div>
            <Button variant="outline" onClick={() => window.location.href = "/dashboard"}>
              Quay lại Dashboard
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-180px)]">
          {/* Conversations Sidebar */}
          <Card className="col-span-12 md:col-span-4 p-0 overflow-hidden flex flex-col">
            <div className="p-4 border-b bg-gray-50">
              <h2 className="font-semibold text-lg">Cuộc trò chuyện</h2>
              {conversations && conversations.length > 0 && (
                <p className="text-sm text-muted-foreground mt-1">
                  {conversations.length} cuộc trò chuyện
                </p>
              )}
            </div>
            <div className="flex-1 overflow-y-auto">
              {!conversations || conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Chưa có cuộc trò chuyện nào</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Mở khóa thông tin liên hệ để bắt đầu trò chuyện
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversationId(conv.id)}
                      className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                        selectedConversationId === conv.id ? "bg-blue-50 border-l-4 border-primary" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{conv.otherUser.name || "Người dùng"}</p>
                            {conv.unreadCount > 0 && (
                              <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                          {conv.lastMessage && (
                            <p className="text-sm text-muted-foreground truncate mt-1">
                              {conv.lastMessage.content}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground ml-2">
                          {new Date(conv.lastMessageAt).toLocaleDateString("vi-VN", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Chat Window */}
          <Card className="col-span-12 md:col-span-8 p-0 overflow-hidden flex flex-col">
            {!selectedConversation ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <MessageCircle className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Chọn cuộc trò chuyện để bắt đầu</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Chọn một cuộc trò chuyện từ danh sách bên trái
                </p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b bg-gray-50">
                  <h3 className="font-semibold">{selectedConversation.otherUser.name || "Người dùng"}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedConversation.otherUser.email || ""}
                  </p>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {!messages || messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      Chưa có tin nhắn nào
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isOwn = msg.senderId === selectedConversation.user1Id || msg.senderId === selectedConversation.user2Id;
                      const isSentByMe = msg.senderId !== selectedConversation.otherUser.id;

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isSentByMe ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[70%] rounded-lg px-4 py-2 ${
                              isSentByMe
                                ? "bg-primary text-white"
                                : "bg-gray-100 text-gray-900"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isSentByMe ? "text-blue-100" : "text-gray-500"
                              }`}
                            >
                              {new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t bg-white">
                  <div className="flex gap-2">
                    <Input
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Nhập tin nhắn..."
                      disabled={sendMutation.isPending}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!messageContent.trim() || sendMutation.isPending}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

