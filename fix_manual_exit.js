// Fixed manual exit algorithm - removing undefined studiedCards reference
      // Topic sayılarını güncelle - manuel çıkışta SADECE KOLAY KARTLARI DÜŞ
      topicsAffected.forEach(topicId => {
        const easyCardsInTopic = easyCards.filter((card: any) => card.topicId === topicId).length;
        
        console.log(`📉 MANUEL ÇIKIŞ Topic ${topicId}: ${easyCardsInTopic} kolay çıkacak`);
        
        // Sadece kolay kartları düş, zor/orta kartlar sayılmaya devam etsin
        for (let i = 0; i < easyCardsInTopic; i++) {
          dispatchTopicCounts({ 
            type: 'UPDATE_SINGLE_TOPIC', 
            payload: { topicId, change: -1 } 
          });
        }
      });