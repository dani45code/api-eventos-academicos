CREATE DATABASE IF NOT EXISTS db_eventos_academicos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_eventos_academicos;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('ORGANIZADOR', 'ASISTENTE') NOT NULL DEFAULT 'ASISTENTE'
);

CREATE TABLE eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organizador_id INT NOT NULL,
  titulo VARCHAR(160) NOT NULL,
  descripcion TEXT NOT NULL,
  modalidad ENUM('PRESENCIAL', 'VIRTUAL') NOT NULL DEFAULT 'PRESENCIAL',
  lugar_o_enlace VARCHAR(200) NOT NULL,
  fecha_evento DATETIME NOT NULL,
  cupo_maximo INT NOT NULL,
  banner_url VARCHAR(255) NULL,
  CONSTRAINT fk_evento_organizador FOREIGN KEY (organizador_id) REFERENCES usuarios(id)
);

CREATE TABLE inscripciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evento_id INT NOT NULL,
  usuario_id INT NOT NULL,
  fecha_inscripcion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('INSCRITO', 'CANCELADO') NOT NULL DEFAULT 'INSCRITO',
  CONSTRAINT fk_insc_evento FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
  CONSTRAINT fk_insc_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT uq_evento_usuario UNIQUE (evento_id, usuario_id)
);

CREATE INDEX idx_eventos_fecha ON eventos(fecha_evento);