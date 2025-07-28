/* Renaissance modal komponent - Orta Çağ Şərq modalının dəqiq kopyası */
{isModalOpen && selectedFeature && selectedSection?.startsWith('renaissance-') && (
  <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
    <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-red-900 to-rose-900 border-red-600 shadow-2xl">
      <div className="flex h-auto">
        {/* Sol Kısım - Renaissance Card Visual */}
        <div className="w-1/2 bg-gradient-to-br from-red-800 to-rose-800 flex items-center justify-center relative border-r border-red-600">
          <div className="relative w-32 h-24">
            {/* Card Background - Renaissance teması */}
            <div className="absolute inset-0 rounded-lg border-2 border-red-500 shadow-2xl"
                 style={{
                   background: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 30%, #ef4444 70%, #f87171 100%)'
                 }}>
              {/* Center Icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-red-100 opacity-100" />
              </div>
            </div>
          </div>
        </div>

        {/* Sağ Kısım - Renaissance Information */}
        <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-red-900">
          {/* Card Name */}
          <h3 className="text-2xl font-bold text-center font-serif text-red-200">
            {selectedFeature.name}
          </h3>
          
          {/* Description */}
          <p className="text-center leading-tight px-3 py-1 text-red-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
            {selectedFeature.description}
          </p>

          {/* Cost and XP Reward */}
          <div className="text-center space-y-2 p-2 bg-red-800/50 rounded-lg border border-red-600">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-red-200">Maliyet:</span>
              <div className="flex items-center">
                <Coins className="w-4 h-4 text-yellow-400 mr-1" />
                <span className="text-yellow-400 font-bold">{selectedFeature.cost}</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-red-200">XP Ödülü:</span>
              <div className="flex items-center">
                <span className="text-purple-400 mr-1">⭐</span>
                <span className="text-purple-400 font-bold">{getXpReward(selectedFeature.id)}</span>
              </div>
            </div>
          </div>

          {/* Action Button - Unlock Logic */}
          {(() => {
            const isUnlocked = userUnlockedFeatures?.some(uf => uf.featureId === selectedFeature.id);
            const canUnlock = !isUnlocked && user && (selectedFeature.cost === 0 || user.coins >= selectedFeature.cost) && isFeatureUnlockable(selectedFeature.id);
            
            if (isUnlocked) {
              return (
                <div className="text-center">
                  <div className="text-green-400 font-bold text-lg flex items-center justify-center">
                    <Star className="w-5 h-5 mr-2 text-green-400" />
                    Kart Açıldı!
                  </div>
                </div>
              );
            }
            
            return (
              <>
                <Button
                  onClick={() => handleUnlockFeature(selectedFeature.id)}
                  disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                  className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUnlocking ? (
                    <>
                      <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Açılıyor...
                    </>
                  ) : (
                    <>
                      <Star className="w-4 h-4 mr-2" />
                      Kartı Aç
                    </>
                  )}
                </Button>
                
                <div className="text-center text-xs text-red-400">
                  Mevcut bakiye: <span className="text-red-400 font-bold">{user?.coins || 0}</span> coin
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </DialogContent>
  </Dialog>
)}