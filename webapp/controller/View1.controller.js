sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
  ],
  function (
    Controller,
    Filter,
    FilterOperator,
    MessageToast,
    MessageBox,
    Fragment,
  ) {
    "use strict";

    return Controller.extend("com.employeedirectory.controller.View1", {
      onOpenAddDialog() {
        this._bIsEdit = false;
        // Set model property to false so button shows "Save"
        this.getView().getModel().setProperty("/editMode", false);
        this._openDialog();
      },

      _openDialog() {
        var oView = this.getView();
        if (!this.pDialog) {
          this.pDialog = Fragment.load({
            id: oView.getId(),
            name: "com.employeedirectory.view.fragments.EmployeeDialog",
            controller: this,
          }).then(function (oDialog) {
            oView.addDependent(oDialog);
            return oDialog;
          });
        }
        this.pDialog.then(function (oDialog) {
          oDialog.open();
        });
      },

      onCloseDialog() {
        this.byId("employeeDialog").close();
        // Clear inputs
        this.byId("firstNameInput").setValue("");
        this.byId("lastNameInput").setValue("");
        this.byId("designationInput").setValue("");
      },

      onSaveEmployee() {
        var oView = this.getView();
        var oModel = oView.getModel();
        var aEmployees = oModel.getProperty("/Employees") || [];

        var sFirstName = this.byId("firstNameInput").getValue();
        var sLastName = this.byId("lastNameInput").getValue();
        var sDesignation = this.byId("designationInput").getValue();

        // Fixed validation: trigger error only if fields are empty
        if (!sFirstName || !sLastName || !sDesignation) {
          MessageBox.error("All fields are required!!!");
          return;
        }

        if (this._bIsEdit) {
          // UPDATE EXISTING
          oModel.setProperty(this._sEditedPath + "/FirstName", sFirstName);
          oModel.setProperty(this._sEditedPath + "/LastName", sLastName);
          oModel.setProperty(this._sEditedPath + "/Designation", sDesignation);
          MessageToast.show("Employee Updated!");
        } else {
          // ADD NEW
          var oNewEmployee = {
            EmployeeID: aEmployees.length + 101,
            FirstName: sFirstName,
            LastName: sLastName,
            Designation: sDesignation,
          };
          aEmployees.push(oNewEmployee);
          oModel.setProperty("/Employees", aEmployees);
          MessageToast.show("Employee Added!");
        }

        oModel.refresh(true);
        this.onCloseDialog();
      },

      onEdit(oEvent) {
        this._bIsEdit = true;
        this.getView().getModel().setProperty("/editMode", true); // Button shows "Update"

        var oItem = oEvent.getSource().getParent().getParent(); // Adjusting parent depth
        var oContext = oItem.getBindingContext();
        this._sEditedPath = oContext.getPath();

        var oEmployee = oContext.getObject();

        this._openDialog();

        this.pDialog.then(
          function () {
            this.byId("firstNameInput").setValue(oEmployee.FirstName);
            this.byId("lastNameInput").setValue(oEmployee.LastName);
            this.byId("designationInput").setValue(oEmployee.Designation);
          }.bind(this),
        );
      },

      onDelete(oEvent) {
        var oItem = oEvent.getSource().getParent();
        var sPath = oItem.getBindingContext().getPath();
        var iIndex = parseInt(sPath.split("/").pop());

        var oModel = this.getView().getModel();
        var aEmployees = oModel.getProperty("/Employees");

        MessageBox.confirm("Are you sure you want to delete this employee?", {
          Designation: "Confirm Deletion",
          initialFocus: MessageBox.Action.NO,
          actions: [MessageBox.Action.YES, MessageBox.Action.NO],
          onClose: function (oAction) {
            if (oAction === MessageBox.Action.YES) {
              aEmployees.splice(iIndex, 1);
              oModel.setProperty("/Employees", aEmployees);
              oModel.refresh(true); // Ensures the UI reflects the deletion immediately
              MessageToast.show("Employee Deleted");
            }
          },
        });
      },

      onSearch(oEvent) {
        var sQuery = oEvent.getParameter("query");
        var aFilters = [];

        if (sQuery && sQuery.length > 0) {
          var oFilter1 = new Filter(
            "FirstName",
            FilterOperator.Contains,
            sQuery,
          );
          var oFilter2 = new Filter(
            "LastName",
            FilterOperator.Contains,
            sQuery,
          );
          aFilters.push(
            new Filter({ filters: [oFilter1, oFilter2], and: false }),
          );
        }

        this.byId("empTable").getBinding("items").filter(aFilters);
      },
    });
  },
);
