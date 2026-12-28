"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { formatCurrency } from "@/src/utils/formatCurrency"
import Notification from "@/components/common/Notification"
import { Ban, CheckCircle2 } from "lucide-react"

type PaymentFormProps = {
    orderId: number
    outstandingBalance: number
    receiptStatus: string
}

export default function PaymentForm({
    orderId,
    outstandingBalance,
    receiptStatus
}: PaymentFormProps) {
    const router = useRouter()

    const [amount, setAmount] = useState("")
    const [method, setMethod] = useState("TRANSFER")
    const [installments, setInstallments] = useState("1")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showMessage, setShowMessage] = useState(false)
    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState<"success" | "error">("success")
    const [isClosing, setIsClosing] = useState(false)

    const isCreditCard = method === "CREDIT_CARD"

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        setMessage("")
        setIsSubmitting(true)

        try {
            const response = await fetch(
                `/api/natura-orders/${orderId}/payments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        amount: Number(amount),
                        method,
                        installments: Number(installments)
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                setMessage(data.error)
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }
            setMessage(data.message)
            setMessageType("success")
            setShowMessage(true)
            setIsClosing(false)
            setAmount("")
            setMethod("TRANSFER")
            setInstallments("1")

            router.refresh()
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Ocurrió un error inesperado."
            )
            setMessageType("error")
            setShowMessage(true)
            setIsClosing(false)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleCloseNotification = useCallback(() => setIsClosing(true), [])

    const handleExitNotification = useCallback(() => {
    setShowMessage(false)
    setIsClosing(false)
    }, [])

    if (receiptStatus === "CANCELLED") {
        return (
            <div className="bg-red-50 border border-red-200 p-5 rounded-2xl flex items-center gap-4">
                <Ban size={28} className="text-red-600 shrink-0" />

                <div>
                    <h2 className="font-semibold text-red-800">
                        Pedido cancelado
                    </h2>
                    <p className="text-sm text-red-700">
                        No se pueden registrar nuevos pagos.
                    </p>
                </div>
            </div>
        )
    }

    if (outstandingBalance <= 0) {
        return (
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex items-center gap-4">
                <CheckCircle2 size={28} className="text-emerald-600 shrink-0" />

                <div>
                    <h2 className="font-semibold text-emerald-800">
                        ¡Pedido completamente pagado!
                    </h2>
                    <p className="text-sm text-emerald-700">
                        No quedan pagos pendientes para este pedido.
                    </p>
                </div>
            </div>
        )
    }

    const exceedsBalance = Number(amount) > outstandingBalance

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl">
            {showMessage &&
                <Notification
                    message={message}
                    type={messageType}
                    isClosing={isClosing}
                    onClose={handleCloseNotification}
                    onExitComplete={handleExitNotification}
                />
            }
            <h2 className="text-lg font-semibold mb-2">
                Registrar pago
            </h2>

            <p className="text-essenza-text/90 mb-4">
                Registrá un pago total o parcial de este pedido.
            </p>

            <p className="text-sm text-essenza-text/70 mb-4">
                Saldo pendiente: {formatCurrency(outstandingBalance)}
            </p>

            <div className="flex flex-col gap-4">
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium mb-1">
                        Importe
                    </label>

                    <input
                        id="amount"
                        type="number"
                        min="1"
                        max={outstandingBalance}
                        step="1"
                        required
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        placeholder="Ej: 15000"
                    />

                    {exceedsBalance && (
                        <p className="mt-1 text-sm text-red-600">
                            El importe no puede superar el saldo pendiente.
                        </p>
                    )}

                </div>

                <div>
                    <label htmlFor="method" className="block text-sm font-medium mb-1">
                        Método de pago
                    </label>

                    <select
                        id="method"
                        value={method}
                        onChange={e => {
                            setMethod(e.target.value)
                            setInstallments("1")
                        }}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                        <option value="CASH">Efectivo</option>
                        <option value="TRANSFER">Transferencia</option>
                        <option value="DEBIT_CARD">Tarjeta de débito</option>
                        <option value="CREDIT_CARD">Tarjeta de crédito</option>
                        <option value="OTHER">Otro</option>
                    </select>
                </div>

                {isCreditCard && (
                    <div>
                        <label htmlFor="installments" className="block text-sm font-medium mb-1">
                            Cantidad de cuotas
                        </label>

                        <input
                            id="installments"
                            type="number"
                            min="1"
                            step="1"
                            required
                            value={installments}
                            onChange={e => setInstallments(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting || exceedsBalance || !amount || Number(amount) <= 0}
                    className="bg-essenza-primary text-white font-medium rounded-lg px-4 py-2 disabled:opacity-50 hover:opacity-90 cursor-pointer"
                >
                    {isSubmitting ? "Registrando..." : "Registrar pago"}
                </button>
            </div>
        </form>
    )
}
