import { type FormEvent, useEffect, useState } from "react";
import axios from "axios";
import api from "../api/axios";
import "./AddUserModal.css";

type AddUserRole = "USER" | "ADMIN";
type AddUserLanguage = "EN" | "HY" | "RU";

type CreatedUserResponse = {
    id: string;
    email: string;
    role: AddUserRole;
    status: "ACTIVE" | "INACTIVE";
    profile: {
        firstName: string | null;
        lastName: string | null;
        birthDate?: string | null;
        phoneNumber?: string | null;
    } | null;
    addresses?: {
        country: string;
        city: string;
        street: string;
        zipCode: string;
        primary: boolean;
    }[];
    preferences?: {
        emailNotifications: boolean;
        smsNotifications: boolean;
        language: AddUserLanguage;
    } | null;
};

type ErrorResponse = {
    message?: string;
    errors?: string[];
    error?: string;
};

type FieldName =
    | "email"
    | "password"
    | "role"
    | "firstName"
    | "lastName"
    | "birthDate"
    | "phoneNumber"
    | "country"
    | "city"
    | "street"
    | "zipCode"
    | "language";

type FieldErrors = Partial<Record<FieldName, string>>;

interface AddUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUserCreated?: (user: CreatedUserResponse) => void;
    onUserUpdated?: (user: CreatedUserResponse) => void;
    initialUser?: CreatedUserResponse | null;
}

const responseFieldMap: Record<string, FieldName> = {
    email: "email",
    password: "password",
    role: "role",
    "profile.firstName": "firstName",
    "profile.lastName": "lastName",
    "profile.birthDate": "birthDate",
    "profile.phoneNumber": "phoneNumber",
    "addresses[0].country": "country",
    "addresses[0].city": "city",
    "addresses[0].street": "street",
    "addresses[0].zipCode": "zipCode",
    "preferences.language": "language",
};

function capitalizeFirstLetter(message: string): string {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
        return "";
    }

    return trimmedMessage.charAt(0).toUpperCase() + trimmedMessage.slice(1);
}

function parseFieldErrors(errors: string[]): { fieldErrors: FieldErrors; formErrors: string[] } {
    return errors.reduce<{ fieldErrors: FieldErrors; formErrors: string[] }>(
        (result, error) => {
            const separatorIndex = error.indexOf(":");

            if (separatorIndex === -1) {
                result.formErrors.push(capitalizeFirstLetter(error));
                return result;
            }

            const responseField = error.slice(0, separatorIndex).trim();
            const message = capitalizeFirstLetter(error.slice(separatorIndex + 1));
            const fieldName = responseFieldMap[responseField];

            if (fieldName && message) {
                result.fieldErrors[fieldName] = message;
            } else {
                result.formErrors.push(capitalizeFirstLetter(error));
            }

            return result;
        },
        { fieldErrors: {}, formErrors: [] },
    );
}

function getSaveUserErrors(error: unknown): { formMessage: string; fieldErrors: FieldErrors } {
    if (!axios.isAxiosError<ErrorResponse | string>(error)) {
        return { formMessage: "Failed to save user.", fieldErrors: {} };
    }

    const responseData = error.response?.data;

    if (typeof responseData === "string") {
        return { formMessage: capitalizeFirstLetter(responseData) || "Failed to save user.", fieldErrors: {} };
    }

    const responseErrors = responseData?.errors?.filter(Boolean) ?? [];
    if (responseErrors.length > 0) {
        const parsedErrors = parseFieldErrors(responseErrors);

        return {
            formMessage: parsedErrors.formErrors.join(", "),
            fieldErrors: parsedErrors.fieldErrors,
        };
    }

    if (responseData?.message) {
        return { formMessage: capitalizeFirstLetter(responseData.message), fieldErrors: {} };
    }

    if (responseData?.error) {
        return { formMessage: capitalizeFirstLetter(responseData.error), fieldErrors: {} };
    }

    return { formMessage: "Failed to save user.", fieldErrors: {} };
}

export default function AddUserModal({
                                         isOpen,
                                         onClose,
                                         onUserCreated,
                                         onUserUpdated,
                                         initialUser,
                                     }: AddUserModalProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<AddUserRole>("USER");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [birthDate, setBirthDate] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [country, setCountry] = useState("");
    const [city, setCity] = useState("");
    const [street, setStreet] = useState("");
    const [zipCode, setZipCode] = useState("");
    const [isPrimaryAddress, setIsPrimaryAddress] = useState(false);
    const [emailNotifications, setEmailNotifications] = useState(false);
    const [smsNotifications, setSmsNotifications] = useState(false);
    const [language, setLanguage] = useState<AddUserLanguage>("EN");
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const isEditMode = Boolean(initialUser);

    const resetForm = (): void => {
        setEmail("");
        setPassword("");
        setRole("USER");
        setFirstName("");
        setLastName("");
        setBirthDate("");
        setPhoneNumber("");
        setCountry("");
        setCity("");
        setStreet("");
        setZipCode("");
        setIsPrimaryAddress(false);
        setEmailNotifications(false);
        setSmsNotifications(false);
        setLanguage("EN");
        setErrorMessage("");
        setFieldErrors({});
    };

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (!initialUser) {
            resetForm();
            return;
        }

        const primaryAddress = initialUser.addresses?.find((address) => address.primary) ?? initialUser.addresses?.[0];

        setEmail(initialUser.email);
        setPassword("");
        setRole(initialUser.role);
        setFirstName(initialUser.profile?.firstName ?? "");
        setLastName(initialUser.profile?.lastName ?? "");
        setBirthDate(initialUser.profile?.birthDate ?? "");
        setPhoneNumber(initialUser.profile?.phoneNumber ?? "");
        setCountry(primaryAddress?.country ?? "");
        setCity(primaryAddress?.city ?? "");
        setStreet(primaryAddress?.street ?? "");
        setZipCode(primaryAddress?.zipCode ?? "");
        setIsPrimaryAddress(primaryAddress?.primary ?? false);
        setEmailNotifications(initialUser.preferences?.emailNotifications ?? false);
        setSmsNotifications(initialUser.preferences?.smsNotifications ?? false);
        setLanguage(initialUser.preferences?.language ?? "EN");
        setErrorMessage("");
        setFieldErrors({});
    }, [isOpen, initialUser]);

    if (!isOpen) return null;

    const renderFieldError = (fieldName: FieldName) =>
        fieldErrors[fieldName] ? <span className="field-error">{fieldErrors[fieldName]}</span> : null;

    const handleClose = (): void => {
        if (isSaving) {
            return;
        }

        resetForm();
        onClose();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setIsSaving(true);
        setErrorMessage("");
        setFieldErrors({});

        try {
            const requestBody = {
                email,
                ...(password ? { password } : {}),
                role,
                status: "ACTIVE",
                profile: {
                    firstName,
                    lastName,
                    birthDate,
                    phoneNumber,
                },
                addresses: [
                    {
                        country,
                        city,
                        street,
                        zipCode,
                        primary: isPrimaryAddress,
                    },
                ],
                preferences: {
                    emailNotifications,
                    smsNotifications,
                    language,
                },
            };

            if (initialUser) {
                const response = await api.patch<CreatedUserResponse>(`/users/${encodeURIComponent(initialUser.id)}`, requestBody);
                onUserUpdated?.(response.data);
            } else {
                const response = await api.post<CreatedUserResponse>("/users", {
                    ...requestBody,
                    password,
                });
                onUserCreated?.(response.data);
            }

            resetForm();
            onClose();
        } catch (error) {
            console.error("Creating user failed", error);
            const saveUserErrors = getSaveUserErrors(error);
            setErrorMessage(saveUserErrors.formMessage);
            setFieldErrors(saveUserErrors.fieldErrors);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="modal-overlay">
            <form className="add-user-modal" onSubmit={handleSubmit}>
                <div className="modal-header">
                    <h2>{isEditMode ? "Edit User" : "Add User"}</h2>
                    <button className="close-btn" type="button" onClick={handleClose} disabled={isSaving}>
                        x
                    </button>
                </div>

                {errorMessage ? <p className="modal-error">{errorMessage}</p> : null}

                <div className="modal-body">
                    {/* Account Information */}
                    <section>
                        <h3>Account Information</h3>

                        <div className="form-grid two-columns">
                            <div className="form-group">
                                <label>Email *</label>
                                {renderFieldError("email")}
                                <input
                                    type="email"
                                    placeholder="veroniidca@example.com"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    autoComplete="off"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>{isEditMode ? "Password" : "Password *"}</label>
                                {renderFieldError("password")}
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    minLength={8}
                                    maxLength={30}
                                    autoComplete="new-password"
                                    required={!isEditMode}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Role *</label>
                            {renderFieldError("role")}
                            <select value={role} onChange={(event) => setRole(event.target.value as AddUserRole)} required>
                                <option value="USER">USER</option>
                                <option value="ADMIN">ADMIN</option>
                            </select>
                        </div>
                    </section>

                    {/* Profile */}
                    <section>
                        <h3>Profile Information</h3>

                        <div className="form-grid two-columns">
                            <div className="form-group">
                                <label>First Name *</label>
                                {renderFieldError("firstName")}
                                <input type="text" value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
                            </div>

                            <div className="form-group">
                                <label>Last Name *</label>
                                {renderFieldError("lastName")}
                                <input type="text" value={lastName} onChange={(event) => setLastName(event.target.value)} required />
                            </div>

                            <div className="form-group">
                                <label>Birth Date *</label>
                                {renderFieldError("birthDate")}
                                <input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} required />
                            </div>

                            <div className="form-group">
                                <label>Phone Number *</label>
                                {renderFieldError("phoneNumber")}
                                <input
                                    type="text"
                                    value={phoneNumber}
                                    onChange={(event) => setPhoneNumber(event.target.value)}
                                    pattern="\+?[0-9]{10,15}"
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    {/* Address */}
                    <section>
                        <h3>Address</h3>

                        <div className="form-grid three-columns">
                            <div className="form-group">
                                <label>Country *</label>
                                {renderFieldError("country")}
                                <input type="text" value={country} onChange={(event) => setCountry(event.target.value)} required />
                            </div>

                            <div className="form-group">
                                <label>City *</label>
                                {renderFieldError("city")}
                                <input type="text" value={city} onChange={(event) => setCity(event.target.value)} required />
                            </div>

                            <div className="form-group">
                                <label>Street *</label>
                                {renderFieldError("street")}
                                <input type="text" value={street} onChange={(event) => setStreet(event.target.value)} required />
                            </div>
                        </div>

                        <div className="form-grid two-columns">
                            <div className="form-group">
                                <label>Zip Code *</label>
                                {renderFieldError("zipCode")}
                                <input type="text" value={zipCode} onChange={(event) => setZipCode(event.target.value)} required />
                            </div>

                            <div className="checkbox-group">
                                <input
                                    type="checkbox"
                                    checked={isPrimaryAddress}
                                    onChange={(event) => setIsPrimaryAddress(event.target.checked)}
                                />
                                <span>Primary Address</span>
                            </div>
                        </div>
                    </section>

                    {/* Preferences */}
                    <section>
                        <h3>Preferences</h3>

                        <div className="preferences">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={emailNotifications}
                                    onChange={(event) => setEmailNotifications(event.target.checked)}
                                />
                                Email Notifications
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={smsNotifications}
                                    onChange={(event) => setSmsNotifications(event.target.checked)}
                                />
                                SMS Notifications
                            </label>

                            <div className="form-group language">
                                <label>Language</label>
                                {renderFieldError("language")}
                                <select value={language} onChange={(event) => setLanguage(event.target.value as AddUserLanguage)}>
                                    <option value="EN">EN</option>
                                    <option value="HY">HY</option>
                                    <option value="RU">RU</option>
                                </select>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="modal-footer">
                    <button className="cancel-btn" type="button" onClick={handleClose} disabled={isSaving}>
                        Cancel
                    </button>

                    <button className="save-btn" type="submit" disabled={isSaving}>
                        {isSaving ? "Saving..." : isEditMode ? "Update User" : "Save User"}
                    </button>
                </div>
            </form>
        </div>
    );
}
