"use client";

import type { FieldProperty, FormMode } from "@/core/types/fields";

import { isTest } from "@/core/lib/utils/process";
import FormArray from "./forms/form-array";
import FormBankAccount from "./forms/form-bank-account";
import FormBirthdayArray from "./forms/form-birthday-array";
import FormCheckBox from "./forms/form-checkbox";
import FormCheckBoxList from "./forms/form-checkbox-list";
import FormCombobox from "./forms/form-combobox";
import FormDate from "./forms/form-date";
import FormDisplay from "./forms/form-display";
import FormGroup from "./forms/form-group";
import FormHidden from "./forms/form-hidden";
import FormImage from "./forms/form-image";
import FormInputWithOptions from "./forms/form-input-with-options";
import { FormMapPositionWrapper } from "./forms/form-map-position-wrapper";
import FormRadio from "./forms/form-radio";
import FormRichText from "./forms/form-richtext";
import FormSelect from "./forms/form-select";
import FormSimpleArray from "./forms/form-simple-array";
import FormText from "./forms/form-text";
import FormTextarea from "./forms/form-textarea";
import FormUserAccountAddress from "./forms/form-user-account-address";
import FormYMD from "./forms/form-ymd";

type Props = {
  name: string;
  property: FieldProperty;
  mode: FormMode;
};

/**
 * [概要]
 * FormのTypeに応じたコンポーネントを出力する
 */
export default function FormTypeRenderer({ name, property, mode }: Props) {
  switch (property.type) {
    case "hidden":
      return <FormHidden mode={mode} name={name} property={property} />;
    case "display":
      return <FormDisplay mode={mode} name={name} property={property} />;
    case "text":
      return <FormText mode={mode} name={name} property={property} />;
    case "email":
      return <FormText mode={mode} name={name} property={property} />;
    case "tel":
      return <FormText mode={mode} name={name} property={property} />;
    case "url":
      return <FormText mode={mode} name={name} property={property} />;
    case "number":
      return <FormText mode={mode} name={name} property={property} />;
    case "textarea":
      return <FormTextarea mode={mode} name={name} property={property} />;
    case "richtext":
      return <FormRichText mode={mode} name={name} property={property} />;
    case "radio":
      return <FormRadio mode={mode} name={name} property={property} />;
    case "select":
      return <FormSelect mode={mode} name={name} property={property} />;
    case "checkbox":
      return <FormCheckBox mode={mode} name={name} property={property} />;
    case "date":
      return <FormDate mode={mode} name={name} property={property} />;
    case "ymd":
      return <FormYMD mode={mode} name={name} property={property} />;
    case "group":
      return <FormGroup mode={mode} name={name} property={property} />;
    case "array":
      return <FormArray mode={mode} name={name} property={property} />;
    case "simple-array":
      return <FormSimpleArray mode={mode} name={name} property={property} />;
    case "birthday-array":
      return <FormBirthdayArray mode={mode} name={name} property={property} />;
    case "combobox":
      return <FormCombobox mode={mode} name={name} property={property} />;
    case "image":
      return <FormImage mode={mode} name={name} property={property} />;
    case "checkbox-list":
      return <FormCheckBoxList mode={mode} name={name} property={property} />;
    case "user-account-address":
      return (
        <FormUserAccountAddress mode={mode} name={name} property={property} />
      );
    case "bank-account":
      return <FormBankAccount mode={mode} name={name} property={property} />;
    case "input-with-option":
      return (
        <FormInputWithOptions mode={mode} name={name} property={property} />
      );
    case "map-position":
      if (!isTest) {
        return (
          <FormMapPositionWrapper mode={mode} name={name} property={property} />
        );
      }

      return null;
    default:
      break;
  }
  return <></>;
}
