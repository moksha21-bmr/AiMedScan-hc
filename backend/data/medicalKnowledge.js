/**
 * Attach medicines, home remedies, and doctor type to predictions.
 */
const medicalKnowledgeDB = {
  "common cold": {
    medicines:  ["Paracetamol", "Cetirizine", "Cough syrup"],
    remedies:   ["Honey and ginger tea", "Steam inhalation", "Rest and fluids"],
    doctorType: "General Physician",
  },
  "influenza": {
    medicines:  ["Oseltamivir (Tamiflu)", "Paracetamol", "Ibuprofen"],
    remedies:   ["Rest", "Plenty of fluids", "Warm soups"],
    doctorType: "General Physician",
  },
  "pneumonia": {
    medicines:  ["Amoxicillin", "Azithromycin", "Cephalexin"],
    remedies:   ["Rest", "Fluids", "Humidifier"],
    doctorType: "Pulmonologist",
  },
  "bronchitis": {
    medicines:  ["Salbutamol inhaler", "Amoxicillin", "Guaifenesin"],
    remedies:   ["Steam inhalation", "Honey tea", "Avoid smoking"],
    doctorType: "Pulmonologist",
  },
  "gastroenteritis": {
    medicines:  ["ORS", "Ondansetron", "Metronidazole"],
    remedies:   ["BRAT diet", "Stay hydrated", "Electrolytes"],
    doctorType: "Gastroenterologist",
  },
  "migraine": {
    medicines:  ["Ibuprofen", "Sumatriptan", "Paracetamol"],
    remedies:   ["Dark quiet room", "Cold compress", "Rest"],
    doctorType: "Neurologist",
  },
  "allergic rhinitis": {
    medicines:  ["Cetirizine", "Loratadine", "Fluticasone nasal spray"],
    remedies:   ["Avoid allergens", "Saline nasal rinse", "Air purifier"],
    doctorType: "Allergist / ENT",
  },
  "asthma": {
    medicines:  ["Salbutamol inhaler", "Budesonide inhaler", "Montelukast"],
    remedies:   ["Avoid triggers", "Breathing exercises", "Humidifier"],
    doctorType: "Pulmonologist",
  },
  "sinusitis": {
    medicines:  ["Amoxicillin", "Pseudoephedrine", "Saline spray"],
    remedies:   ["Steam inhalation", "Warm compress", "Hydration"],
    doctorType: "ENT Specialist",
  },
  "urinary tract infection": {
    medicines:  ["Ciprofloxacin", "Nitrofurantoin", "Trimethoprim"],
    remedies:   ["Drink plenty of water", "Cranberry juice", "Avoid irritants"],
    doctorType: "Urologist / General Physician",
  },
  "diabetes": {
    medicines:  ["Metformin", "Insulin", "Glipizide"],
    remedies:   ["Low sugar diet", "Regular exercise", "Monitor blood sugar"],
    doctorType: "Endocrinologist",
  },
  "hypertension": {
    medicines:  ["Amlodipine", "Atenolol", "Losartan"],
    remedies:   ["Low salt diet", "Exercise", "Reduce stress"],
    doctorType: "Cardiologist",
  },
  "default": {
    medicines:  ["Consult a doctor for appropriate medication"],
    remedies:   ["Rest", "Stay hydrated", "Monitor symptoms"],
    doctorType: "General Physician",
  },
};

const attachMedicalKnowledge = (predictions, patientAge) => {
  return predictions.map((pred) => {
    const key      = (pred.disease || "").toLowerCase();
    const knowledge = medicalKnowledgeDB[key] || medicalKnowledgeDB["default"];

    // Filter out certain medicines for children under 12
    let medicines = [...knowledge.medicines];
    if (patientAge && patientAge < 12) {
      medicines = medicines.filter(
        (m) => !["Ibuprofen", "Aspirin", "Ciprofloxacin"].includes(m)
      );
      if (medicines.length === 0) medicines = ["Consult a paediatrician"];
    }

    return {
      ...pred,
      medicines,
      homeRemedies: knowledge.remedies,
      doctorType:   knowledge.doctorType,
    };
  });
};

const detectEmergency = (symptoms) => {
  const emergencyKeywords = [
    "chest pain", "difficulty breathing", "shortness of breath",
    "unconscious", "seizure", "severe bleeding", "loss of consciousness",
    "paralysis", "stroke", "heart attack",
  ];

  const lowerSymptoms = symptoms.map((s) => s.toLowerCase());
  const isEmergency   = lowerSymptoms.some((s) =>
    emergencyKeywords.some((kw) => s.includes(kw))
  );

  return {
    isEmergency,
    message: isEmergency
      ? "⚠️ Emergency symptoms detected. Please call emergency services (112) immediately or go to the nearest ER."
      : null,
  };
};

module.exports = { attachMedicalKnowledge, detectEmergency };
