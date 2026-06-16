import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useLocation, useRoute } from "wouter";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function DeliveryConfirm() {
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/driver/delivery/:shipmentId");
  const shipmentId = params?.shipmentId ? parseInt(params.shipmentId) : null;

  const [recipientName, setRecipientName] = useState("");
  const [observations, setObservations] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const shipmentQuery = trpc.shipments.getById.useQuery({ id: shipmentId || 0 }, { enabled: !!shipmentId });
  const deliveryMutation = trpc.deliveries.create.useMutation();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;

    const handleMouseDown = () => setIsDrawing(true);
    const handleMouseUp = () => setIsDrawing(false);
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDrawing) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      ctx.beginPath();
      ctx.lineTo(x, y);
      ctx.stroke();
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mousemove", handleMouseMove);

    return () => {
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isDrawing]);

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipmentId) return;

    if (!recipientName) {
      toast.error("Nome do recebedor é obrigatório");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      toast.error("Erro ao capturar assinatura");
      return;
    }

    const signatureData = canvas.toDataURL("image/png");

    setIsSubmitting(true);
    try {
      await deliveryMutation.mutateAsync({
        shipmentId,
        recipientName,
        signatureUrl: signatureData,
        notes: observations || undefined,
        latitude: 0,
        longitude: 0,
      });

      toast.success("Entrega confirmada com sucesso!");
      setTimeout(() => navigate("/driver/dashboard"), 1000);
    } catch (error: any) {
      toast.error(error.message || "Erro ao confirmar entrega");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!shipmentId) {
    return <div className="p-8">Remessa não encontrada</div>;
  }

  const shipment = shipmentQuery.data;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Confirmar Entrega</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Finalize a entrega com assinatura digital</p>
        </div>

        {shipment && (
          <Card>
            <CardHeader>
              <CardTitle>Informações da Remessa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Número</p>
                  <p className="font-mono font-semibold text-slate-900 dark:text-white">{shipment.shipmentNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Destinatário</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{shipment.recipientName}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Origem</p>
                  <p className="text-slate-900 dark:text-white">{shipment.originUnitId}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Destino</p>
                  <p className="text-slate-900 dark:text-white">{shipment.destinationUnitId}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Descrição</p>
                <p className="text-slate-900 dark:text-white">{shipment.description}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Confirmação de Entrega</CardTitle>
            <CardDescription>Preencha os dados e capture a assinatura do recebedor</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="recipientName">Nome do Recebedor *</Label>
                <Input
                  id="recipientName"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Nome completo de quem recebeu"
                />
              </div>

              <div>
                <Label htmlFor="observations">Observações</Label>
                <Textarea
                  id="observations"
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Observações sobre a entrega..."
                  className="min-h-20"
                />
              </div>

              <div>
                <Label>Assinatura Digital *</Label>
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-800">
                  <canvas
                    ref={canvasRef}
                    className="w-full h-48 cursor-crosshair bg-white dark:bg-slate-900"
                  />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Assine no espaço acima</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearSignature}
                  className="mt-2"
                >
                  Limpar Assinatura
                </Button>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/driver/dashboard")}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-green-500 hover:bg-green-600 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Confirmando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Confirmar Entrega
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
