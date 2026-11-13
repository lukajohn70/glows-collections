<?php

namespace App\Mail;

use App\Models\Invoice;
use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderPlacedMailable extends Mailable
{
    use Queueable, SerializesModels;

    public ?Invoice $invoice;

    /**
     * Create a new message instance.
     */
    public function __construct(
        public Order $order,
        ?Invoice $invoice = null
    ) {
        $this->order->loadMissing(['items', 'invoice.items']);
        $this->invoice = $invoice ?? $this->order->invoice ?? Invoice::where('order_id', $this->order->id)->first();

        if ($this->invoice) {
            $this->invoice->loadMissing(['items', 'order']);
        }
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Order Confirmation & Invoice [{$this->order->order_number}] — Glows Collections",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.order_placed',
            with: [
                'order' => $this->order,
                'invoice' => $this->invoice,
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        $attachments = [];

        if ($this->invoice) {
            $pdf = Pdf::loadView('pdf.invoice', [
                'invoice' => $this->invoice,
            ])->setPaper('a4', 'portrait');

            $attachments[] = Attachment::fromData(
                fn () => $pdf->output(),
                "{$this->invoice->invoice_number}.pdf"
            )->withMime('application/pdf');
        }

        return $attachments;
    }
}
