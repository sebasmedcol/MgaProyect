const mongoose = require('mongoose');

const pagoSchema = new mongoose.Schema({
  metodoPago: {
    type: String,
    required: true,
    trim: true,
    enum: ['Tarjeta', 'Transferencia', 'Efectivo', 'PSE', 'Nequi', 'Daviplata']
  },
  ventas: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venta',
    required: true
  },
  numeroTransaccion: {
    type: String,
    required: false,
    trim: true
  }
}, {
  timestamps: true,
  collection: 'pagos'
});

// Virtual para información de la venta (opcional, puedes mantenerlo si lo necesitas)
pagoSchema.virtual('infoVenta').get(function() {
  if (this.ventas) {
    return {
      _id: this.ventas._id,
      tipo: this.ventas.tipo || 'Sin tipo',
      fechaInicio: this.ventas.fechaInicio,
      fechaFin: this.ventas.fechaFin,
      estado: this.ventas.estado || 'Sin estado',
      valor_total: this.ventas.valor_total || 0
    };
  }
  return null;
});

// Configuración para incluir virtuals en JSON
pagoSchema.set('toJSON', { 
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    delete ret.id;
    return ret;
  }
});

pagoSchema.set('toObject', { 
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    delete ret.id;
    return ret;
  }
});

// Método estático para buscar con detalles (opcional)
pagoSchema.statics.buscarConDetalles = function() {
  return this.find()
    .populate({
      path: 'ventas',
      populate: {
        path: 'beneficiarioId',
        model: 'Beneficiario'
      }
    })
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Pago', pagoSchema, 'pagos');