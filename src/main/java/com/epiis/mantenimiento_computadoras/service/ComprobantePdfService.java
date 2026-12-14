package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.epiis.mantenimiento_computadoras.entity.Comprobante;
import com.epiis.mantenimiento_computadoras.entity.DetalleComprobante;
import com.epiis.mantenimiento_computadoras.repository.ComprobanteRepository;
import com.epiis.mantenimiento_computadoras.repository.DetalleComprobanteRepository;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

@Service
public class ComprobantePdfService {

    private final ComprobanteRepository comprobanteRepository;
    private final DetalleComprobanteRepository detalleRepository;

    public ComprobantePdfService(
            ComprobanteRepository comprobanteRepository,
            DetalleComprobanteRepository detalleRepository) {
        this.comprobanteRepository = comprobanteRepository;
        this.detalleRepository = detalleRepository;
    }

    @Transactional(readOnly = true)
    public byte[] generarPdf(Long idComprobante) {

        Comprobante comprobante = comprobanteRepository.findById(idComprobante)
                .orElseThrow(() ->
                        new NegocioException("No existe el comprobante"));

        List<DetalleComprobante> detalles =
                detalleRepository.findByComprobante_IdComprobante(idComprobante);

        try (ByteArrayOutputStream salida = new ByteArrayOutputStream()) {

            Document documento = new Document();
            PdfWriter.getInstance(documento, salida);
            documento.open();

            Font titulo = FontFactory.getFont(
                    FontFactory.HELVETICA, 18, Font.BOLD);
            Font subtitulo = FontFactory.getFont(
                    FontFactory.HELVETICA, 12, Font.BOLD);
            Font normal = FontFactory.getFont(
                    FontFactory.HELVETICA, 10, Font.NORMAL);

            Paragraph encabezado = new Paragraph(
                    "COMPROBANTE DE PAGO", titulo);
            encabezado.setAlignment(Element.ALIGN_CENTER);
            documento.add(encabezado);

            documento.add(new Paragraph(
                    comprobante.getTipoComprobante() + "  "
                    + comprobante.getSerie() + "-"
                    + comprobante.getNumero(), subtitulo));

            documento.add(new Paragraph(
                    "Estado: " + comprobante.getEstado(), normal));

            DateTimeFormatter formatoFecha =
                    DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

            documento.add(new Paragraph(
                    "Fecha de emisión: "
                    + comprobante.getFechaEmision().format(formatoFecha),
                    normal));

            documento.add(new Paragraph(" "));

            documento.add(new Paragraph("DATOS DEL CLIENTE", subtitulo));
            documento.add(new Paragraph(
                    "Nombre / Razón social: "
                    + valor(comprobante.getRazonSocialCliente()), normal));
            documento.add(new Paragraph(
                    "Documento: "
                    + valor(comprobante.getTipoDocumentoCliente())
                    + " - "
                    + valor(comprobante.getNumeroDocumentoCliente()), normal));
            documento.add(new Paragraph(
                    "Dirección: "
                    + valor(comprobante.getDireccionCliente()), normal));
            documento.add(new Paragraph(
                    "Solicitud de mantenimiento: "
                    + comprobante.getSolicitud().getIdSolicitud(), normal));

            documento.add(new Paragraph(" "));
            documento.add(new Paragraph("DETALLE", subtitulo));
            documento.add(new Paragraph(" "));

            PdfPTable tabla = new PdfPTable(4);
            tabla.setWidthPercentage(100);
            tabla.setWidths(new float[]{4, 1, 2, 2});

            agregarCelda(tabla, "Descripción", true);
            agregarCelda(tabla, "Cant.", true);
            agregarCelda(tabla, "P. unitario", true);
            agregarCelda(tabla, "Subtotal", true);

            for (DetalleComprobante detalle : detalles) {
                agregarCelda(tabla, detalle.getDescripcion(), false);
                agregarCelda(tabla, String.valueOf(detalle.getCantidad()), false);
                agregarCelda(tabla, soles(detalle.getPrecioUnitario()), false);
                agregarCelda(tabla, soles(detalle.getSubtotal()), false);
            }

            documento.add(tabla);
            documento.add(new Paragraph(" "));

            Paragraph subtotal = new Paragraph(
                    "Subtotal: " + soles(comprobante.getSubtotal()), normal);
            subtotal.setAlignment(Element.ALIGN_RIGHT);
            documento.add(subtotal);

            Paragraph igv = new Paragraph(
                    "IGV: " + soles(comprobante.getIgv()), normal);
            igv.setAlignment(Element.ALIGN_RIGHT);
            documento.add(igv);

            Paragraph total = new Paragraph(
                    "TOTAL: " + soles(comprobante.getTotal()), subtitulo);
            total.setAlignment(Element.ALIGN_RIGHT);
            documento.add(total);

            documento.add(new Paragraph(" "));
            Paragraph pie = new Paragraph(
                    "Gracias por confiar en nuestro servicio.", normal);
            pie.setAlignment(Element.ALIGN_CENTER);
            documento.add(pie);

            documento.close();

            return salida.toByteArray();

        } catch (Exception e) {
            throw new NegocioException(
                    "Error al generar el PDF del comprobante", e);
        }
    }

    private void agregarCelda(
            PdfPTable tabla, String texto, boolean encabezado) {

        Font fuente = FontFactory.getFont(
                FontFactory.HELVETICA,
                9,
                encabezado ? Font.BOLD : Font.NORMAL);

        PdfPCell celda = new PdfPCell(new Phrase(texto, fuente));
        celda.setPadding(6);
        tabla.addCell(celda);
    }

    private String soles(BigDecimal monto) {
        return "S/ " + monto.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private String valor(String texto) {
        return texto == null || texto.isBlank() ? "-" : texto;
    }
}