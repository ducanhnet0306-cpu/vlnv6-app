module.exports = {
    multipass: true,
    floatPrecision: 2,
    plugins: [
        { name: 'removeDoctype' },
        { name: 'removeXMLProcInst' },
        { name: 'removeComments' },
        { name: 'removeMetadata' },
        { name: 'removeTitle' },
        { name: 'removeDesc' },
        { name: 'removeUselessDefs' },
        { name: 'removeEditorsNSData' },
        { name: 'removeEmptyAttrs' },
        { name: 'removeHiddenElems' },
        { name: 'removeEmptyText' },
        { name: 'removeEmptyContainers' },
        { name: 'cleanupEnableBackground' },
        { name: 'convertStyleToAttrs' },
        { name: 'convertColors' },
        { name: 'cleanupNumericValues' },
        { name: 'collapseGroups' },
        { name: 'mergePaths' },
        { name: 'removeUnknownsAndDefaults' },
        { name: 'removeDimensions', params: { keepViewBox: true } },
        { name: 'removeRasterImages' },
        { name: 'removeAttrs', params: { attrs: ['(class|id|data-.*)'] } }
    ]
};
