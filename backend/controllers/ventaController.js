const Venta = require("../models/Venta")

// GET - Obtener todas las ventas
exports.getVentas = async (req, res) => {
  try {
    const ventas = await Venta.find()
      .sort({ createdAt: -1 })
      .populate("beneficiarioId")
      .populate("matriculaId")
      .populate("cursoId")
    res.json(ventas)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// GET - Obtener una venta por ID
exports.getVentaById = async (req, res) => {
  try {
    const venta = await Venta.findById(req.params.id)
      .populate("beneficiarioId")
      .populate("matriculaId")
      .populate("cursoId")
    if (venta) {
      res.json(venta)
    } else {
      res.status(404).json({ message: "Venta no encontrada" })
    }
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// POST - Crear una nueva venta
exports.createVenta = async (req, res) => {
  try {
    // Depuración: Verificar los datos recibidos
    console.log('=== DATOS RECIBIDOS PARA CREAR VENTA ===');
    console.log('Body completo:', JSON.stringify(req.body, null, 2));
    console.log('Tipo de venta:', req.body.tipo);
    console.log('BeneficiarioId:', req.body.beneficiarioId);
    console.log('MatriculaId:', req.body.matriculaId);
    console.log('CursoId:', req.body.cursoId);
    console.log('FechaInicio:', req.body.fechaInicio);
    console.log('FechaFin:', req.body.fechaFin);
    console.log('ValorTotal:', req.body.valor_total);
    console.log('Consecutivo:', req.body.consecutivo);
    console.log('CodigoVenta:', req.body.codigoVenta);
    console.log('========================================');

    // Validar campos requeridos antes de crear la venta
    if (!req.body.beneficiarioId || !req.body.fechaInicio || !req.body.valor_total) {
      return res.status(400).json({ message: 'Faltan campos requeridos en la solicitud', data: req.body });
    }

    // Validar campos específicos según el tipo de venta
    if (req.body.tipo === 'curso' && !req.body.cursoId) {
      return res.status(400).json({ message: 'El campo cursoId es requerido para ventas de tipo curso', data: req.body });
    }

    if (req.body.tipo === 'matricula' && !req.body.matriculaId) {
      return res.status(400).json({ message: 'El campo matriculaId es requerido para ventas de tipo matricula', data: req.body });
    }

    // Verificar si el código de venta ya existe
    const ventaExistente = await Venta.findOne({ codigoVenta: req.body.codigoVenta });
    if (ventaExistente) {
      return res.status(400).json({ 
        message: `El código de venta ${req.body.codigoVenta} ya existe en la base de datos`,
        data: req.body 
      });
    }

    const venta = new Venta({
      beneficiarioId: req.body.beneficiarioId,
      matriculaId: req.body.matriculaId || null,
      cursoId: req.body.cursoId || null,
      numero_de_clases: req.body.numero_de_clases || null,
      ciclo: req.body.ciclo || null,
      tipo: req.body.tipo,
      fechaInicio: req.body.fechaInicio,
      fechaFin: req.body.fechaFin,
      estado: req.body.estado,
      valor_total: req.body.valor_total,
      observaciones: req.body.observaciones || null,
      descuento: req.body.descuento || 0,
    })

    // Usar consecutivo y código proporcionados por el frontend (que ya usa contadores específicos)
    venta.consecutivo = req.body.consecutivo;
    venta.codigoVenta = req.body.codigoVenta;

    const nuevaVenta = await venta.save()
    console.log('Venta creada exitosamente:', nuevaVenta._id);
    res.status(201).json(nuevaVenta)
  } catch (error) {
    console.error('Error al crear venta:', error);
    console.error('Error details:', error.message);
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', error.errors);
    }
    res.status(400).json({ 
      message: error.message,
      details: error.errors || error.stack
    })
  }
}

// PUT - Actualizar una venta
exports.updateVenta = async (req, res) => {
  try {
    console.log('=== ACTUALIZANDO VENTA ===');
    console.log('ID:', req.params.id);
    console.log('Body:', JSON.stringify(req.body, null, 2));

    // Actualizar campos permitidos
    const camposPermitidos = [
      "beneficiarioId",
      "matriculaId",
      "cursoId",
      "numero_de_clases",
      "ciclo",
      "fechaInicio",
      "fechaFin",
      "estado",
      "valor_total",
      "observaciones",
      "descuento",
      "motivoAnulacion",
    ]

    const updateData = {};
    camposPermitidos.forEach((campo) => {
      if (req.body[campo] !== undefined) {
        updateData[campo] = req.body[campo]
      }
    })

    // Agregar updatedAt
    updateData.updatedAt = new Date();

    console.log('Datos a actualizar:', updateData);

    const ventaActualizada = await Venta.findByIdAndUpdate(
      req.params.id,
      updateData,
      { 
        new: true, 
        runValidators: false // Deshabilitar validadores para actualizaciones parciales
      }
    )

    if (!ventaActualizada) {
      return res.status(404).json({ message: "Venta no encontrada" })
    }

    console.log('Venta actualizada exitosamente:', ventaActualizada._id);
    res.json(ventaActualizada)
  } catch (error) {
    console.error('Error al actualizar venta:', error);
    console.error('Error details:', error.message);
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', error.errors);
    }
    res.status(400).json({ 
      message: error.message,
      details: error.errors || error.stack
    })
  }
}

// DELETE - Eliminar una venta
exports.deleteVenta = async (req, res) => {
  try {
    const venta = await Venta.findById(req.params.id)
    if (!venta) {
      return res.status(404).json({ message: "Venta no encontrada" })
    }

    await venta.deleteOne()
    res.json({ message: "Venta eliminada" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// PATCH - Anular una venta con motivo
exports.anularVenta = async (req, res) => {
  try {
    const venta = await Venta.findById(req.params.id)
    if (!venta) {
      return res.status(404).json({ message: "Venta no encontrada" })
    }
    if (!req.body.motivoAnulacion) {
      return res.status(400).json({ message: "Debe proporcionar un motivo de anulación" })
    }

    venta.estado = "anulada"
    venta.motivoAnulacion = req.body.motivoAnulacion
    venta.updatedAt = new Date()

    await venta.save()
    res.json({ message: "Venta anulada correctamente", venta })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
