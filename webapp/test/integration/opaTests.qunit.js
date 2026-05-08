/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["com/employeedirectory/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
