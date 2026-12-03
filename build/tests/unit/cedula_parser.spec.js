import { test } from '@japa/runner';
import { interpretarCodigo } from '#services/codigo_parser';
import { parseLecturaCedula } from '#services/cedula_parser';
function pdf417() {
    const bytes = Array.from({ length: 160 }, () => '\0');
    const put = (start, value) => {
        for (let index = 0; index < value.length; index++)
            bytes[start + index] = value[index];
    };
    put(0, 'PubDSK_1');
    put(24, '0001234567');
    put(34, 'GARCIA');
    put(57, 'LOPEZ');
    put(80, 'ANA');
    put(103, 'MARIA');
    put(127, 'F');
    put(128, '19900115');
    return bytes.join('');
}
function pdf417SoloNumero() {
    const bytes = Array.from({ length: 160 }, () => '\0');
    const put = (start, value) => {
        for (let index = 0; index < value.length; index++)
            bytes[start + index] = value[index];
    };
    put(0, 'PubDSK_1');
    put(24, '0009876543');
    return bytes.join('');
}
test.group('lectura de cédula', () => {
    test('lee el nombre en el pdf417', ({ assert }) => {
        const cedula = parseLecturaCedula(pdf417());
        assert.equal(cedula?.numeroDocumento, '1234567');
        assert.equal(cedula?.nombres, 'ANA MARIA');
        assert.equal(cedula?.apellidos, 'GARCIA LOPEZ');
        const lectura = interpretarCodigo(pdf417(), 'PDF417');
        assert.isFalse(lectura.esIlegible);
        assert.isFalse(lectura.esCedulaOpaca);
        assert.isTrue(lectura.puedeCrearPersona);
        assert.include(lectura.numeros, '1234567');
    });
    test('con solo el número deja buscar persona conocida', ({ assert }) => {
        const cedula = parseLecturaCedula(pdf417SoloNumero());
        assert.equal(cedula?.numeroDocumento, '9876543');
        assert.isNull(cedula?.nombres);
        assert.isNull(cedula?.apellidos);
        const lectura = interpretarCodigo(pdf417SoloNumero(), 'PDF417');
        assert.isFalse(lectura.esIlegible);
        assert.isFalse(lectura.esCedulaOpaca);
        assert.isFalse(lectura.puedeCrearPersona);
        assert.include(lectura.numeros, '9876543');
        assert.include(lectura.claves, 'DOC:9876543');
    });
    test('no convierte bytes dañados en una persona', ({ assert }) => {
        const basura = 'µ:ú&¦d X^yfmÖXB )¼À 0000000102';
        assert.isNull(parseLecturaCedula(basura));
        const lectura = interpretarCodigo(basura, 'PDF417');
        assert.isTrue(lectura.esIlegible);
        assert.isFalse(lectura.puedeCrearPersona);
        assert.deepEqual(lectura.numeros, []);
        assert.deepEqual(lectura.claves, []);
    });
    test('sigue leyendo un número con nombre en texto', ({ assert }) => {
        const cedula = parseLecturaCedula('1234567890 GARCIA LOPEZ ANA');
        assert.equal(cedula?.numeroDocumento, '1234567890');
        assert.equal(cedula?.apellidos, 'GARCIA LOPEZ');
        assert.equal(cedula?.nombres, 'ANA');
    });
    test('acepta carné o documento plano sin inventar nombre', ({ assert }) => {
        const lectura = interpretarCodigo('1088123456', 'CODE_128');
        assert.isFalse(lectura.esIlegible);
        assert.isFalse(lectura.puedeCrearPersona);
        assert.include(lectura.numeros, '1088123456');
        assert.include(lectura.claves, '1088123456');
    });
    test('lee la cédula nueva por las tres líneas MRZ', ({ assert }) => {
        const raw = `ICCOL042884493611001<<<<<<<<<<<
0602013M3402144COL1058548013<2
CHAGUENDO<GONZALEZ<<ALEX<JHOAN`;
        const cedula = parseLecturaCedula(raw);
        assert.equal(cedula?.numeroDocumento, '1058548013');
        assert.equal(cedula?.apellidos, 'CHAGUENDO GONZALEZ');
        assert.equal(cedula?.nombres, 'ALEX JHOAN');
        assert.equal(cedula?.sexo, 'M');
        assert.equal(cedula?.fechaNacimiento, '2006-02-01');
        const lectura = interpretarCodigo(raw, 'MRZ');
        assert.isTrue(lectura.puedeCrearPersona);
        assert.isFalse(lectura.esCedulaOpaca);
        assert.include(lectura.numeros, '42884493');
        assert.include(lectura.numeros, '1058548013');
    });
    test('tolera OCR imperfecto del MRZ', ({ assert }) => {
        const raw = `ICCOI042884493611001<<<<<<<<<<
0602013M3402144COL1058548013<2
CHAGUENDO GONZALEZ << ALEX JHOAN`;
        const cedula = parseLecturaCedula(raw);
        assert.equal(cedula?.numeroDocumento, '1058548013');
        assert.equal(cedula?.nombres, 'ALEX JHOAN');
        assert.equal(cedula?.apellidos, 'CHAGUENDO GONZALEZ');
    });
    test('usa el NUIP cuando la línea 1 trae ceros de relleno', ({ assert }) => {
        const raw = `ICCOL000000012305001<<<<<<<<<<
0403151F3203190COL1234567890<0
WALTEROS<<LAURA<<<<<<<<<<<`;
        const cedula = parseLecturaCedula(raw);
        assert.equal(cedula?.numeroDocumento, '1234567890');
        assert.equal(cedula?.nombres, 'LAURA');
        assert.equal(cedula?.apellidos, 'WALTEROS');
    });
    test('lee la línea impresa bajo el PDF417 de la cédula amarilla', ({ assert }) => {
        const raw = 'P-1200100-37137222-M-1065574383-20050519';
        const cedula = parseLecturaCedula(raw);
        assert.equal(cedula?.numeroDocumento, '1065574383');
        assert.equal(cedula?.sexo, 'M');
        assert.isNull(cedula?.nombres);
        assert.isNull(cedula?.fechaNacimiento);
        const lectura = interpretarCodigo(raw, 'OCR');
        assert.equal(lectura.formato, 'SERIAL_REVERSO');
        assert.include(lectura.numeros, '1065574383');
        assert.include(lectura.claves, 'DOC:1065574383');
        assert.isFalse(lectura.esIlegible);
    });
    test('tolera OCR imperfecto de la línea P-/A-/R- del reverso', ({ assert }) => {
        const raw = 'P 1200100 37137222 M 1065574383 20050519';
        const cedula = parseLecturaCedula(raw);
        assert.equal(cedula?.numeroDocumento, '1065574383');
        assert.equal(cedula?.sexo, 'M');
    });
    test('acepta serial reconstruido por OCR parcial', ({ assert }) => {
        const raw = 'P-0000-0000-M-1065574383-20050519';
        const cedula = parseLecturaCedula(raw);
        assert.equal(cedula?.numeroDocumento, '1065574383');
        assert.equal(cedula?.sexo, 'M');
    });
});
//# sourceMappingURL=cedula_parser.spec.js.map