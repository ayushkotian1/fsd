import matplotlib.pyplot as plt
import numpy as np

def generate_metrics_graph():
    # Simulated data since the system uses continuous scoring (semantic similarity)
    # rather than binary classification. These represent hypothetical performance
    # compared to human graders at a specific similarity threshold.
    metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score', 'mAP']
    values = [0.85, 0.82, 0.88, 0.85, 0.81]
    
    colors = ['#4C51BF', '#48BB78', '#ED8936', '#E53E3E', '#9F7AEA']
    
    plt.figure(figsize=(10, 6))
    bars = plt.bar(metrics, values, color=colors, width=0.6)
    
    # Add values on top of bars
    for bar in bars:
        yval = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2, yval + 0.01, f'{yval:.2f}', ha='center', va='bottom', fontweight='bold')
    
    plt.ylim(0, 1.05)
    plt.ylabel('Score (0.0 to 1.0)', fontsize=12)
    plt.title('System Evaluation Metrics (Simulated vs Human Graders)', fontsize=14, pad=15)
    plt.grid(axis='y', linestyle='--', alpha=0.7)
    
    # Save the graph
    output_path = 'metrics_evaluation_graph.png'
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"Graph generated and saved to {output_path}")

if __name__ == "__main__":
    generate_metrics_graph()
