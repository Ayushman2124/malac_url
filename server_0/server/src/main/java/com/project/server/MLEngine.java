package com.project.server;

import weka.classifiers.Classifier;
import weka.classifiers.trees.J48; // Using J48 (Decision Tree) - fast and accurate
import weka.core.Attribute;
import weka.core.DenseInstance;
import weka.core.Instances;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.io.BufferedReader;
import java.io.FileReader;
import java.util.ArrayList;

@Service
public class MLEngine {

    private Classifier classifier;
    private Instances dataStructure;
    private boolean isTrained = false;

    // 1. DEFINE THE FEATURES (Inputs for the AI)
    // Matches your Report Section 2.1.2 "Feature Extraction"
    private ArrayList<Attribute> getAttributeList() {
        ArrayList<Attribute> attributes = new ArrayList<>();
        attributes.add(new Attribute("urlLength"));
        attributes.add(new Attribute("dotCount"));
        attributes.add(new Attribute("slashCount"));
        attributes.add(new Attribute("dashCount"));
        attributes.add(new Attribute("digitCount"));
        
        // The "Class" (Output) - Is it Safe or Malicious?
        ArrayList<String> classVal = new ArrayList<>();
        classVal.add("safe");
        classVal.add("malicious");
        attributes.add(new Attribute("class", classVal));
        
        return attributes;
    }

    // 2. EXTRACT FEATURES FROM URL
    // Converts a URL string into math: "google.com" -> [10, 1, 0, 0, 0]
    private double[] extractFeatures(String url, String label) {
        double[] values = new double[6];
        values[0] = url.length(); // Length
        values[1] = url.length() - url.replace(".", "").length(); // Count Dots
        values[2] = url.length() - url.replace("/", "").length(); // Count Slashes
        values[3] = url.length() - url.replace("-", "").length(); // Count Dashes
        values[4] = url.chars().filter(Character::isDigit).count(); // Count Numbers
        
        // Label (0 = safe, 1 = malicious)
        if (label != null) {
            values[5] = label.equals("malicious") ? 1.0 : 0.0;
        }
        return values;
    }

    // 3. TRAIN THE MODEL (On Startup)
    @PostConstruct
    public void trainModel() {
        try {
            System.out.println("ML Engine: Starting Training...");
            
            // Create the dataset structure
            dataStructure = new Instances("URLDataset", getAttributeList(), 10000);
            dataStructure.setClassIndex(dataStructure.numAttributes() - 1);

            // Read CSV (Limit to 5000 rows for speed in this demo)
            BufferedReader br = new BufferedReader(new FileReader("dataset.csv"));
            br.readLine(); // Skip header
            String line;
            int counter = 0;
            
            while ((line = br.readLine()) != null && counter < 5000) {
                String[] parts = line.split(",", 2);
                if (parts.length >= 2) {
                    String url = parts[0];
                    // Map Kaggle labels to simple "safe" vs "malicious"
                    String rawLabel = parts[1].toLowerCase();
                    String label = rawLabel.equals("benign") ? "safe" : "malicious";
                    
                    // Add to training data
                    dataStructure.add(new DenseInstance(1.0, extractFeatures(url, label)));
                    counter++;
                }
            }
            br.close();

            // Build the Classifier (J48 Decision Tree)
            classifier = new J48();
            classifier.buildClassifier(dataStructure);
            isTrained = true;
            System.out.println("ML Engine: Training Complete! Processed " + counter + " URLs.");

        } catch (Exception e) {
            System.out.println("ML Engine Error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // 4. PREDICT NEW URL
    public String predict(String url) {
        if (!isTrained) return "Model Loading...";
        
        try {
            // Convert URL to features
            double[] features = extractFeatures(url, null); // Label is null because we are guessing
            
            // Create a Weka Instance
            DenseInstance instance = new DenseInstance(1.0, features);
            instance.setDataset(dataStructure);
            
            // Ask Model to Classify
            double result = classifier.classifyInstance(instance);
            
            return dataStructure.classAttribute().value((int) result); // Returns "safe" or "malicious"
        } catch (Exception e) {
            return "Error";
        }
    }
}